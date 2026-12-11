// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Controller, Get, Inject } from '@nestjs/common';

import * as ordersTableReadinessPortModule from '../../application/ports/orders-table-readiness.port';
import { OrdersTableReadinessPort } from '../../application/ports/orders-table-readiness.port';
import {
  TableReadiness,
  createUnknownTableReadiness,
} from '../../domain/table-readiness';

/**
 * Resuelve una sola vez el token de readiness exportado por el módulo de puertos,
 * manteniendo la capa HTTP desacoplada del alias concreto del token.
 */
function resolveOrdersTableReadinessToken(): string | symbol {
  const portModule = ordersTableReadinessPortModule as unknown as Record<
    string,
    unknown
  >;
  const candidate =
    portModule.ORDERS_TABLE_READINESS_PORT ??
    portModule.ORDERS_TABLE_READINESS ??
    portModule.ORDERS_TABLE_READINESS_TOKEN;

  if (typeof candidate === 'symbol' || typeof candidate === 'string') {
    return candidate;
  }

  return Symbol.for('ORDERS_TABLE_READINESS');
}

export const ORDERS_TABLE_READINESS_HTTP_TOKEN =
  resolveOrdersTableReadinessToken();

function sanitizeText(value: unknown, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized = value.trim();

  return normalized.length === 0 ? fallback : normalized.slice(0, 300);
}

/**
 * Capa HTTP de salud: expone el estado de la tabla de órdenes.
 * La lógica de comprobación vive en el puerto inyectado; aquí solo se consume.
 */
@Controller('health')
export class HealthController {
  constructor(
    @Inject(ORDERS_TABLE_READINESS_HTTP_TOKEN)
    private readonly readinessPort: OrdersTableReadinessPort,
  ) {}

  @Get('ready')
  async checkOrdersTableReadiness(): Promise<TableReadiness> {
    try {
      const readiness = await this.readTableReadiness();

      return {
        ready: readiness.ready === true,
        tableName: sanitizeText(readiness.tableName, 'unknown'),
        status: sanitizeText(readiness.status, 'UNKNOWN'),
        message: sanitizeText(
          readiness.message,
          'Orders table readiness is unavailable.',
        ),
      };
    } catch {
      return createUnknownTableReadiness(
        'unknown',
        'Orders table readiness could not be determined at this time.',
      );
    }
  }

  private async readTableReadiness(): Promise<TableReadiness> {
    throw new Error('TODO(reto): readTableReadiness');
  }
}