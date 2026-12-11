import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import {
  DynamoDbClient,
  OrdersTableGateway,
} from '../orders/infrastructure/persistence/orders-table.gateway';

class FakeDynamoDbClient implements DynamoDbClient {
  readonly commands: unknown[] = [];

  constructor(
    private readonly responder: (command: unknown) => Promise<unknown>,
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

describe('OrdersTableGateway', () => {
  it('informa lista una tabla activa con configuracion completa', async () => {
    const client = new FakeDynamoDbClient(async () => ({
      Table: {
        TableName: 'orders-table',
        TableStatus: 'ACTIVE',
      },
    }));
    const gateway = new OrdersTableGateway(client, buildConfig());

    const readiness = await gateway.check();

    expect(readiness).toMatchObject({
      ready: true,
      tableName: 'orders-table',
      status: 'ACTIVE',
    });
    expect(readiness.message).toContain('orders-table');
    expect(client.commands).toHaveLength(1);

    const command = client.commands[0] as {
      input: { TableName: string };
    };
    expect(command.input).toEqual({ TableName: 'orders-table' });
  });

  it('rechaza la configuracion sin nombre de tabla', async () => {
    const client = new FakeDynamoDbClient(async () => {
      throw new Error('The client must not be called.');
    });
    const gateway = new OrdersTableGateway(
      client,
      buildConfig({ tableName: '' }),
    );

    const readiness = await gateway.check();

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('CONFIGURATION_ERROR');
    expect(readiness.message).toContain('ORDERS_TABLE_NAME');
    expect(client.commands).toHaveLength(0);
  });

  it('distingue una tabla inexistente', async () => {
    const client = new FakeDynamoDbClient(async () => {
      const error = new Error('Resource not found');
      error.name = 'ResourceNotFoundException';
      throw error;
    });
    const gateway = new OrdersTableGateway(client, buildConfig());

    const readiness = await gateway.check();

    expect(readiness).toMatchObject({
      ready: false,
      status: 'TABLE_NOT_FOUND',
    });
    expect(readiness.message).not.toContain('Resource not found');
    expect(readiness.message).not.toContain('stack');
  });

  it('aisla un fallo del proveedor', async () => {
    const client = new FakeDynamoDbClient(async () => {
      const error = new Error('connect ETIMEDOUT 10.0.0.1:443');
      error.name = 'TimeoutError';
      throw error;
    });
    const gateway = new OrdersTableGateway(client, buildConfig());

    const readiness = await gateway.check();

    expect(readiness).toMatchObject({
      ready: false,
      status: 'DEPENDENCY_UNAVAILABLE',
    });
    expect(readiness.message).not.toContain('ETIMEDOUT');
    expect(gateway.getLastDiagnostic()).toBe('TimeoutError');
  });
});