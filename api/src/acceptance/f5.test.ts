import { OrderNotFoundError } from '../orders/domain/order-errors';
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import {
  DynamoOrderDeleter,
  OrderDeletionError,
} from '../orders/infrastructure/persistence/dynamo-order-deleter';
import { DynamoDbClient } from '../orders/infrastructure/persistence/orders-table.gateway';

class FakeDynamoDbClient implements DynamoDbClient {
  readonly commands: unknown[] = [];

  constructor(
    private readonly responder: (command: unknown) => Promise<unknown> = async () => ({}),
  ) {}

  async send(command: any): Promise<any> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function buildConfig(overrides: Partial<OrdersTableConfig> = {}): OrdersTableConfig {
  return {
    region: 'us-east-1',
    tableName: 'orders-test',
    entityTypeIndexName: 'entityType-createdAt-index',
    orderEntityType: 'ORDER',
    ...overrides,
  };
}

function readCommandInput(command: unknown): Record<string, any> {
  if (typeof command !== 'object' || command === null || !('input' in command)) {
    throw new Error('The captured command does not expose an input.');
  }

  const input = (command as { input?: unknown }).input;
  if (typeof input !== 'object' || input === null) {
    throw new Error('The captured command input is invalid.');
  }

  return input as Record<string, any>;
}

async function captureRejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject, but it resolved.');
}

describe('DynamoOrderDeleter', () => {
  it('elimina una orden existente con una precondicion', async () => {
    const client = new FakeDynamoDbClient(async () => ({}));
    const deleter = new DynamoOrderDeleter(client, buildConfig());

    await deleter.delete('order-1', 7);

    expect(client.commands).toHaveLength(1);
    const commandInput = readCommandInput(client.commands[0]);
    expect(commandInput.TableName).toBe('orders-test');
    expect(commandInput.Key).toEqual({ orderId: 'order-1' });
    expect(commandInput.ConditionExpression).toContain('attribute_exists');
    expect(commandInput.ConditionExpression).toContain(
      '#version = :expectedVersion',
    );
    expect(commandInput.ExpressionAttributeValues[':expectedVersion']).toBe(7);
  });

  it('traduce la condicion fallida al eliminar una orden ausente', async () => {
    const failure = Object.assign(new Error('conditional write failed'), {
      name: 'ConditionalCheckFailedException',
    });
    const client = new FakeDynamoDbClient(async () => {
      throw failure;
    });
    const deleter = new DynamoOrderDeleter(client, buildConfig());

    const error = await captureRejection(deleter.delete('missing-order'));

    expect(error).toBeInstanceOf(OrderNotFoundError);
    expect((error as OrderNotFoundError).orderId).toBe('missing-order');
    expect(client.commands).toHaveLength(1);
  });

  it('aisla un fallo del cliente al eliminar', async () => {
    const cause = Object.assign(
      new Error('Provisioned throughput exceeded for table orders-prod'),
      { name: 'ProvisionedThroughputExceededException' },
    );
    const client = new FakeDynamoDbClient(async () => {
      throw cause;
    });
    const deleter = new DynamoOrderDeleter(client, buildConfig());

    const error = await captureRejection(deleter.delete('order-1'));

    expect(error).toBeInstanceOf(OrderDeletionError);
    expect((error as Error).message).not.toContain('Provisioned throughput');
    expect((error as { cause?: unknown }).cause).toBe(cause);
  });
});