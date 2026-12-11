import { CreateOrderInput } from '../orders/domain/order';
import { InvalidOrderError } from '../orders/domain/order-errors';
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import {
  DynamoOrderCreator,
  OrderAlreadyExistsError,
} from '../orders/infrastructure/persistence/dynamo-order-creator';

class FakeDynamoDbClient {
  readonly commands: unknown[] = [];

  constructor(
    private readonly responder: (command: unknown) => Promise<unknown> = async () => ({}),
  ) {}

  send(command: any): Promise<any> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function buildConfig(
  overrides: Partial<OrdersTableConfig> = {},
): OrdersTableConfig {
  return {
    region: 'us-east-1',
    tableName: 'orders-table',
    endpoint: undefined,
    entityTypeIndexName: 'entityType-createdAt-index',
    orderEntityType: 'ORDER',
    ...overrides,
  };
}

function buildCreator(
  client: FakeDynamoDbClient,
  overrides: Partial<OrdersTableConfig> = {},
): DynamoOrderCreator {
  return new DynamoOrderCreator(
    client,
    buildConfig(overrides),
    { generate: () => 'order-123' },
    { now: () => new Date('2026-02-03T04:05:06.000Z') },
  );
}

function validInput(): CreateOrderInput {
  return {
    customerId: 'customer-9',
    currency: 'usd',
    items: [
      {
        productId: 'p-1',
        productName: 'Mechanical keyboard',
        quantity: 2,
        unitPrice: 50.25,
      },
      {
        productId: 'p-2',
        productName: 'Mouse',
        quantity: 1,
        unitPrice: 19.5,
      },
    ],
  };
}

describe('DynamoOrderCreator', () => {
  it('crea una orden y la persiste con una escritura condicional', async () => {
    const client = new FakeDynamoDbClient();
    const creator = buildCreator(client);

    const order = await creator.create(validInput());

    expect(order).toMatchObject({
      id: 'order-123',
      customerId: 'customer-9',
      status: 'PENDING',
      currency: 'USD',
      totalAmount: 120,
      version: 1,
      createdAt: '2026-02-03T04:05:06.000Z',
      updatedAt: '2026-02-03T04:05:06.000Z',
    });
    expect(order.items).toHaveLength(2);
    expect(client.commands).toHaveLength(1);

    const put = client.commands[0] as {
      input: {
        TableName: string;
        ConditionExpression: string;
        Item: Record<string, unknown>;
      };
    };

    expect(put.input.TableName).toBe('orders-table');
    expect(put.input.ConditionExpression).toBe(
      'attribute_not_exists(orderId)',
    );
    expect(put.input.Item).toMatchObject({
      orderId: 'order-123',
      entityType: 'ORDER',
      customerId: 'customer-9',
      status: 'PENDING',
      currency: 'USD',
      totalAmount: 120,
      version: 1,
      createdAt: '2026-02-03T04:05:06.000Z',
      updatedAt: '2026-02-03T04:05:06.000Z',
    });
  });

  it('rechaza una orden sin lineas validas antes de escribir', async () => {
    const invalidInputs: CreateOrderInput[] = [
      {
        customerId: 'customer-9',
        currency: 'USD',
        items: [],
      },
      {
        customerId: 'customer-9',
        currency: 'USD',
        items: [
          {
            productId: 'p-1',
            productName: 'Mechanical keyboard',
            quantity: 0,
            unitPrice: 10,
          },
        ],
      },
    ];

    for (const input of invalidInputs) {
      const client = new FakeDynamoDbClient();
      const creator = buildCreator(client);

      await expect(creator.create(input)).rejects.toBeInstanceOf(
        InvalidOrderError,
      );
      expect(client.commands).toHaveLength(0);
    }
  });

  it('traduce una colision de identificador a orden duplicada', async () => {
    const client = new FakeDynamoDbClient(async () => {
      const error = new Error('Conditional check failed');
      error.name = 'ConditionalCheckFailedException';
      throw error;
    });
    const creator = buildCreator(client);

    await expect(creator.create(validInput())).rejects.toMatchObject({
      name: 'OrderAlreadyExistsError',
      code: 'ORDER_ALREADY_EXISTS',
      orderId: 'order-123',
      statusCode: 409,
    });
    expect(client.commands).toHaveLength(1);
  });
});