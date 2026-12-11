import { Module, Provider } from '@nestjs/common';

import { OrdersCommandService } from './application/orders-command.service';
import { OrdersQueryService } from './application/orders-query.service';
import { ORDER_CREATOR } from './application/ports/order-creator.port';
import { ORDER_READER } from './application/ports/order-reader.port';
import { ORDER_UPDATER_PORT } from './application/ports/order-updater.port';
import { ORDER_DELETER_PORT } from './application/ports/order-deleter.port';
import { ORDERS_TABLE_READINESS_PORT } from './application/ports/orders-table-readiness.port';
import { ORDER_ID_GENERATOR, CLOCK } from './application/ports/identity-and-time.ports';
import { OrdersTableConfig, loadOrdersTableConfig } from './infrastructure/config/orders-table.config';
import { SystemClock } from './infrastructure/adapters/system-clock';
import { UuidOrderIdGenerator } from './infrastructure/adapters/uuid-order-id-generator';
import { DynamoOrderCreator } from './infrastructure/persistence/dynamo-order-creator';
import { DynamoOrderDeleter } from './infrastructure/persistence/dynamo-order-deleter';
import { DynamoOrderReader } from './infrastructure/persistence/dynamo-order-reader';
import { DynamoOrderUpdater } from './infrastructure/persistence/dynamo-order-updater';
import { DYNAMODB_DOCUMENT_CLIENT } from './infrastructure/persistence/dynamodb-client.provider';
import { DynamoDbClient, OrdersTableGateway } from './infrastructure/persistence/orders-table.gateway';
import { HealthController } from './interfaces/http/health.controller';
import { OrdersController } from './interfaces/http/orders.controller';

// Tokens propios del módulo: configuración y cliente de DynamoDB inyectables por símbolo.
export const ORDERS_TABLE_CONFIG_TOKEN = Symbol.for('ORDERS_TABLE_CONFIG');
export const ORDERS_DYNAMODB_CLIENT_TOKEN = Symbol.for('ORDERS_DYNAMODB_CLIENT');

// La configuración se lee de variables de entorno del servidor en el arranque.
const ordersTableConfigProvider: Provider = {
  provide: ORDERS_TABLE_CONFIG_TOKEN,
  useFactory: (): OrdersTableConfig => loadOrdersTableConfig(),
};

const dynamoDbClientProvider: Provider = {
  provide: ORDERS_DYNAMODB_CLIENT_TOKEN,
  useExisting: DYNAMODB_DOCUMENT_CLIENT as any,
};

// Identificadores y reloj: el dominio pide los puertos, el sistema los implementa.
const identityAndTimeProviders: Provider[] = [
  { provide: UuidOrderIdGenerator, useClass: UuidOrderIdGenerator },
  { provide: SystemClock, useClass: SystemClock },
  { provide: ORDER_ID_GENERATOR as any, useExisting: UuidOrderIdGenerator },
  { provide: CLOCK as any, useExisting: SystemClock },
];

// Adaptadores de persistencia DynamoDB; cada uno recibe el cliente y la configuración.
const persistenceProviders: Provider[] = [
  {
    provide: DynamoOrderCreator,
    useFactory: (
      client: DynamoDbClient,
      config: OrdersTableConfig,
      ids: UuidOrderIdGenerator,
      clock: SystemClock,
    ): DynamoOrderCreator => new DynamoOrderCreator(client, config, ids, clock),
    inject: [
      ORDERS_DYNAMODB_CLIENT_TOKEN,
      ORDERS_TABLE_CONFIG_TOKEN,
      UuidOrderIdGenerator,
      SystemClock,
    ],
  },
  {
    provide: DynamoOrderReader,
    useFactory: (client: DynamoDbClient, config: OrdersTableConfig): DynamoOrderReader =>
      new DynamoOrderReader(client, config),
    inject: [ORDERS_DYNAMODB_CLIENT_TOKEN, ORDERS_TABLE_CONFIG_TOKEN],
  },
  {
    provide: DynamoOrderUpdater,
    useFactory: (
      client: DynamoDbClient,
      config: OrdersTableConfig,
      clock: SystemClock,
    ): DynamoOrderUpdater => new DynamoOrderUpdater(client, config, clock),
    inject: [ORDERS_DYNAMODB_CLIENT_TOKEN, ORDERS_TABLE_CONFIG_TOKEN, SystemClock],
  },
  {
    provide: DynamoOrderDeleter,
    useFactory: (client: DynamoDbClient, config: OrdersTableConfig): DynamoOrderDeleter =>
      new DynamoOrderDeleter(client, config),
    inject: [ORDERS_DYNAMODB_CLIENT_TOKEN, ORDERS_TABLE_CONFIG_TOKEN],
  },
  {
    provide: OrdersTableGateway,
    useFactory: (client: DynamoDbClient, config: OrdersTableConfig): OrdersTableGateway =>
      new OrdersTableGateway(client, config),
    inject: [ORDERS_DYNAMODB_CLIENT_TOKEN, ORDERS_TABLE_CONFIG_TOKEN],
  },
];

// Cada puerto de aplicación se resuelve al adaptador concreto ya registrado.
const applicationPortProviders: Provider[] = [
  { provide: ORDER_CREATOR as any, useExisting: DynamoOrderCreator },
  { provide: ORDER_READER as any, useExisting: DynamoOrderReader },
  { provide: ORDER_UPDATER_PORT as any, useExisting: DynamoOrderUpdater },
  { provide: ORDER_DELETER_PORT as any, useExisting: DynamoOrderDeleter },
];

// La lectura de disponibilidad de la tabla la responde el gateway de persistencia.
const readinessProviders: Provider[] = [
  { provide: ORDERS_TABLE_READINESS_PORT as any, useExisting: OrdersTableGateway },
];

/**
 * Módulo de órdenes: la capa de dominio define los puertos, la infraestructura
 * DynamoDB los implementa y los controladores solo conocen los contratos.
 */
@Module({
  controllers: [OrdersController, HealthController],
  providers: [
    dynamoDbClientProvider,
    ordersTableConfigProvider,
    ...identityAndTimeProviders,
    ...persistenceProviders,
    ...applicationPortProviders,
    ...readinessProviders,
    OrdersCommandService,
    OrdersQueryService,
  ],
  exports: [OrdersCommandService, OrdersQueryService],
})
export class OrdersModule {}