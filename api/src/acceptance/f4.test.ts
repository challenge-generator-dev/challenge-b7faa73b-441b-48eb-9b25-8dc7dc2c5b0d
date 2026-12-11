import {
  InvalidOrderError,
  OrderVersionConflictError,
} from '../orders/domain/order-errors';
import {
  Order,
  UpdateOrderInput,
} from '../orders/domain/order';
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import { DynamoOrderUpdater } from '../orders/infrastructure/persistence/dynamo-order-updater';
import { DynamoDbClient } from '../orders/infrastructure/persistence/orders-table.gateway';

const NOW = new Date('2026-02-01T12:00:00.000Z');
const CREATED_AT = '2026-01-15T08:30:00.000Z';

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

function buildStoredOrder(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    orderId: 'order-1',
    entityType: 'ORDER',
    customerId: 'customer-2',
    items: [
      {
        productId: 'product-1',
        productName: 'Mechanical keyboard',
        quantity: 2,
        unitPrice: 45.5,
      },
    ],
    status: 'PENDING',
    currency: 'USD',
    totalAmount: 91,
    version: 4,
    createdAt: CREATED_AT,
    updatedAt: NOW.toISOString(),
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

describe('DynamoOrderUpdater', () => {
  it('actualiza campos permitidos e incrementa la version', async () => {
    const client = new FakeDynamoDbClient(async () => ({
      Attributes: buildStoredOrder(),
    }));
    const updater = new DynamoOrderUpdater(client, buildConfig(), {
      now: () => NOW,
    });
    const input: UpdateOrderInput = {
      expectedVersion: 3,
      customerId: 'customer-2',
      items: [
        {
          productId: 'product-1',
          productName: 'Mechanical keyboard',
          quantity: 2,
          unitPrice: 45.5,
        },
      ],
      currency: 'usd',
    };

    const order: Order = await updater.update('order-1', input, 3);

    expect(order).toMatchObject({
      id: 'order-1',
      customerId: 'customer-2',
      currency: 'USD',
      totalAmount: 91,
      version: 4,
      createdAt: CREATED_AT,
      updatedAt: NOW.toISOString(),
    });

    const commandInput = readCommandInput(client.commands[0]);
    expect(commandInput.TableName).toBe('orders-test');
    expect(commandInput.Key).toEqual({ orderId: 'order-1' });
    expect(commandInput.ConditionExpression).toContain('attribute_exists');
    expect(commandInput.ConditionExpression).toContain(
      '#version = :expectedVersion',
    );
    expect(commandInput.ExpressionAttributeValues[':expectedVersion']).toBe(3);
    expect(commandInput.ExpressionAttributeValues[':nextVersion']).toBe(4);
    expect(commandInput.ExpressionAttributeValues[':customerId']).toBe(
      'customer-2',
    );
    expect(commandInput.ExpressionAttributeValues[':currency']).toBe('USD');
    expect(commandInput.ExpressionAttributeValues[':totalAmount']).toBe(91);
    expect(commandInput.UpdateExpression).not.toContain('#createdAt');
    expect(commandInput.UpdateExpression).not.toContain('#orderId');
  });

  it('traduce la condicion fallida a conflicto de version', async () => {
    const failure = Object.assign(new Error('conditional write failed'), {
      name: 'ConditionalCheckFailedException',
      Item: { orderId: 'order-1', version: 8 },
    });
    const client = new FakeDynamoDbClient(async () => {
      throw failure;
    });
    const updater = new DynamoOrderUpdater(client, buildConfig(), {
      now: () => NOW,
    });

    const error = await captureRejection(
      updater.update(
        'order-1',
        { expectedVersion: 3, customerId: 'customer-2' },
        3,
      ),
    );

    expect(error).toBeInstanceOf(OrderVersionConflictError);
    const conflict = error as OrderVersionConflictError;
    expect(conflict.orderId).toBe('order-1');
    expect(conflict.expectedVersion).toBe(3);
    expect(conflict.currentVersion).toBe(8);
    expect(client.commands).toHaveLength(1);
  });

  it('rechaza cambios de campos inmutables antes de escribir', async () => {
    const client = new FakeDynamoDbClient();
    const updater = new DynamoOrderUpdater(client, buildConfig(), {
      now: () => NOW,
    });
    const input = {
      expectedVersion: 3,
      customerId: 'customer-2',
      orderId: 'order-1',
      createdAt: CREATED_AT,
    } as unknown as UpdateOrderInput;

    const error = await captureRejection(
      updater.update('order-1', input, 3),
    );

    expect(error).toBeInstanceOf(InvalidOrderError);
    expect(client.commands).toHaveLength(0);
  });
});