// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrdersTableReadinessPort } from '../../application/ports/orders-table-readiness.port';
import { TableReadiness } from '../../domain/table-readiness';
import { OrdersTableConfig } from '../config/orders-table.config';

export interface DynamoDbClient {
  send(command: any): Promise<any>;
}

/**
 * Adaptador de infraestructura que verifica si la tabla de ordenes existe y
 * se encuentra en un estado utilizable antes de exponer operaciones de negocio.
 */
export class OrdersTableGateway {
  private lastDiagnostic?: string;

  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
  ) {}

  async check(): Promise<TableReadiness> {
    throw new Error('TODO(reto): check');
  }

  async checkReadiness(): Promise<TableReadiness> {
    throw new Error('TODO(reto): checkReadiness');
  }

  async assertReady(): Promise<TableReadiness> {
    throw new Error('TODO(reto): assertReady');
  }

  getLastDiagnostic(): string | undefined {
    return this.lastDiagnostic;
  }

  private failure(
    tableName: string,
    status: string,
    message: string,
  ): TableReadiness {
    throw new Error('TODO(reto): failure');
  }
}

/**
 * Adaptador que expone el gateway de la tabla a través del puerto de
 * disponibilidad definido por la capa de aplicación.
 */
export class OrdersTableReadinessAdapter implements OrdersTableReadinessPort {
  constructor(private readonly gateway: OrdersTableGateway) {}

  check(): Promise<TableReadiness> {
    return this.gateway.check();
  }

  checkReadiness(): Promise<TableReadiness> {
    return this.gateway.checkReadiness();
  }

  assertReady(): Promise<TableReadiness> {
    return this.gateway.assertReady();
  }
}

function getErrorName(error: unknown): string {
  if (error instanceof Error) {
    return error.name;
  }

  if (typeof error === 'object' && error !== null && 'name' in error) {
    return String((error as { name: unknown }).name);
  }

  return 'UnknownError';
}