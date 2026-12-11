import { OrderNotFoundError } from '../orders/domain/order-errors';
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import {
  DynamoOrderReader,
  OrderReadDependencyError,
} from '../orders/infrastructure/persistence/dynamo-order-reader';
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

function buildStoredOrder(
  orderId: string,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    orderId,
    entityType: 'ORDER',
    customerId: `customer-${orderId}`,
    items: [
      {
        productId: 'product-1',
        productName: 'Mechanical keyboard',
        quantity: 1,
        unitPrice: 89.9,
      },
    ],
    status: 'PENDING',
    currency: 'USD',
    totalAmount: 89.9,
    version: 1,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-01-10T10:00:00.000Z',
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

describe('DynamoOrderReader', () => {
  it('devuelve una pagina de ordenes y el token siguiente', async () => {
    const lastEvaluatedKey = {
      orderId: 'order-2',
      entityType: 'ORDER',
      createdAt: '2026-01-11T10:00:00.000Z',
    };
    const client = new FakeDynamoDbClient(async () => ({
      Items: [
        buildStoredOrder('order-2'),
        buildStoredOrder('order-1', { customerId: 'customer-1' }),
      ],
      LastEvaluatedKey: lastEvaluatedKey,
    }));
    const reader = new DynamoOrderReader(client, buildConfig());
    const cursorKey = {
      orderId: 'order-0',
      entityType: 'ORDER',
      createdAt: '2026-01-09T10:00:00.000Z',
    };
    const cursor = Buffer.from(JSON.stringify(cursorKey), 'utf8').toString('base64url');

    const page = await reader.list({ limit: 2, cursor });

    expect(page.items).toHaveLength(2);
    expect(page.items[0]).toMatchObject({
      id: 'order-2',
      customerId: 'customer-order-2',
      status: 'PENDING',
      totalAmount: 89.9,
      version: 1,
    });
    expect(page.items[1]).toMatchObject({
      id: 'order-1',
      customerId: 'customer-1',
    });
    expect(typeof page.nextCursor).toBe('string');
    expect(page.nextCursor!.length).toBeGreaterThan(0);

    const commandInput = readCommandInput(client.commands[0]);
    expect(commandInput.Limit).toBe(2);
    expect(commandInput.ExclusiveStartKey).toEqual(cursorKey);
  });

  it('devuelve ORDER_NOT_FOUND cuando la orden no existe', async () => {
    const client = new FakeDynamoDbClient(async () => ({}));
    const reader = new DynamoOrderReader(client, buildConfig());

    const error = await captureRejection(reader.get('missing-order'));

    expect(error).toBeInstanceOf(OrderNotFoundError);
    expect((error as OrderNotFoundError).orderId).toBe('missing-order');
  });

  it('traduce un fallo de lectura sin exponer el proveedor', async () => {
    const cause = Object.assign(new Error('capacity details from the provider'), {
      name: 'ProvisionedThroughputExceededException',
    });
    const client = new FakeDynamoDbClient(async () => {
      throw cause;
    });
    const reader = new DynamoOrderReader(client, buildConfig());

    const error = await captureRejection(reader.list({ limit: 5 }));

    expect(error).toBeInstanceOf(OrderReadDependencyError);
    expect((error as Error).message).not.toContain('capacity details');
  });
});