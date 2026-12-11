export const DEFAULT_ORDERS_TABLE_NAME = 'orders';
export const DEFAULT_ENTITY_TYPE_INDEX_NAME = 'entityType-createdAt-index';
export const DEFAULT_ORDER_ENTITY_TYPE = 'ORDER';

export const ORDERS_TABLE_CONFIG = Symbol.for('ORDERS_TABLE_CONFIG');

export interface OrdersTableConfig {
  readonly region: string;
  readonly tableName: string;
  readonly endpoint?: string;
  readonly entityTypeIndexName: string;
  readonly orderEntityType: string;
}

export class OrdersTableConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrdersTableConfigurationError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function readRequiredValue(
  environment: NodeJS.ProcessEnv,
  names: readonly string[],
  description: string,
): string {
  for (const name of names) {
    const value = environment[name]?.trim();

    if (value) {
      return value;
    }
  }

  throw new OrdersTableConfigurationError(
    `Missing ${description}. Define one of: ${names.join(', ')}.`,
  );
}

function readOptionalValue(
  environment: NodeJS.ProcessEnv,
  names: readonly string[],
): string | undefined {
  for (const name of names) {
    const value = environment[name]?.trim();

    if (value) {
      return value;
    }
  }

  return undefined;
}

function validateTableName(tableName: string): string {
  if (!/^[a-zA-Z0-9_.-]{3,255}$/.test(tableName)) {
    throw new OrdersTableConfigurationError(
      `Invalid DynamoDB table name "${tableName}".`,
    );
  }

  return tableName;
}

function validateEndpoint(endpoint: string | undefined): string | undefined {
  if (endpoint === undefined) {
    return undefined;
  }

  let parsed: URL;

  try {
    parsed = new URL(endpoint);
  } catch {
    throw new OrdersTableConfigurationError(
      `Invalid DynamoDB endpoint "${endpoint}".`,
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new OrdersTableConfigurationError(
      'DynamoDB endpoint must use HTTP or HTTPS.',
    );
  }

  return endpoint;
}

export function loadOrdersTableConfig(
  environment: NodeJS.ProcessEnv = process.env,
): OrdersTableConfig {
  const region = readRequiredValue(
    environment,
    ['AWS_REGION', 'AWS_DEFAULT_REGION'],
    'AWS region for the orders table',
  );
  const tableName = validateTableName(
    readOptionalValue(environment, [
      'ORDERS_TABLE_NAME',
      'DYNAMODB_ORDERS_TABLE_NAME',
    ]) ?? DEFAULT_ORDERS_TABLE_NAME,
  );
  const endpoint = validateEndpoint(
    readOptionalValue(environment, [
      'DYNAMODB_ENDPOINT',
      'AWS_ENDPOINT_URL_DYNAMODB',
    ]),
  );
  const entityTypeIndexName =
    readOptionalValue(environment, ['ORDERS_ENTITY_TYPE_INDEX_NAME']) ??
    DEFAULT_ENTITY_TYPE_INDEX_NAME;
  const orderEntityType =
    readOptionalValue(environment, ['ORDERS_ENTITY_TYPE']) ??
    DEFAULT_ORDER_ENTITY_TYPE;

  return {
    region,
    tableName,
    endpoint,
    entityTypeIndexName,
    orderEntityType,
  };
}

export function ordersTableConfigProvider(): {
  provide: symbol;
  useFactory: () => OrdersTableConfig;
} {
  return {
    provide: ORDERS_TABLE_CONFIG,
    useFactory: () => loadOrdersTableConfig(),
  };
}