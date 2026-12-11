import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Provider } from '@nestjs/common';
import {
  loadOrdersTableConfig,
  OrdersTableConfig,
} from '../config/orders-table.config';

export const DYNAMODB_DOCUMENT_CLIENT = Symbol.for('DYNAMODB_DOCUMENT_CLIENT');
export const DYNAMODB_CLIENT = DYNAMODB_DOCUMENT_CLIENT;
export const ORDERS_DYNAMODB_DOCUMENT_CLIENT = DYNAMODB_DOCUMENT_CLIENT;
export const ORDERS_DYNAMODB_CLIENT = DYNAMODB_DOCUMENT_CLIENT;
export const ORDERS_TABLE_CONFIG = Symbol.for('ORDERS_TABLE_CONFIG');

export interface DynamoDbClient {
  send(command: any): Promise<any>;
}

export type OrdersDynamoDbClient = DynamoDbClient;

// El SDK se mantiene en el servidor para no exponer credenciales ni detalles de AWS a la interfaz.
export function createDynamoDbDocumentClient(
  config: OrdersTableConfig,
): DynamoDBDocumentClient {
  const client = new DynamoDBClient({
    region: config.region,
    ...(config.endpoint ? { endpoint: config.endpoint } : {}),
  });

  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });
}

export const createDynamoDBDocumentClient = createDynamoDbDocumentClient;

export function createOrdersDynamoDbDocumentClient(): DynamoDBDocumentClient {
  return createDynamoDbDocumentClient(loadOrdersTableConfig());
}

export const ordersTableConfigProvider: Provider<OrdersTableConfig> = {
  provide: ORDERS_TABLE_CONFIG,
  useFactory: (): OrdersTableConfig => loadOrdersTableConfig(),
};

export const dynamodbDocumentClientProvider: Provider<DynamoDBDocumentClient> = {
  provide: DYNAMODB_DOCUMENT_CLIENT,
  useFactory: createOrdersDynamoDbDocumentClient,
};

// Alias del proveedor del cliente DynamoDB con el nombre que consume el módulo de órdenes.
export const DynamoDbClientProvider: Provider<DynamoDBDocumentClient> =
  dynamodbDocumentClientProvider;

export const dynamoDBDocumentClientProvider = dynamodbDocumentClientProvider;
export const dynamoDbDocumentClientProvider = dynamodbDocumentClientProvider;
export const dynamodbClientProvider = dynamodbDocumentClientProvider;
export const dynamoDBClientProvider = dynamodbDocumentClientProvider;
export const dynamoDbClientProvider = dynamodbDocumentClientProvider;

export const ordersDynamoDbProviders: Provider[] = [
  ordersTableConfigProvider,
  dynamodbDocumentClientProvider,
];

export const ORDERS_DYNAMODB_PROVIDERS = ordersDynamoDbProviders;