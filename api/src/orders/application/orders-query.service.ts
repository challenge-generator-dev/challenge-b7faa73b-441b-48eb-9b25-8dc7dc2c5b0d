import { Inject, Injectable } from '@nestjs/common';

import { OrderReaderPort } from './ports/order-reader.port';
import { ListOrdersQuery, Order, OrderPage } from '../domain/order';
import {
  InvalidOrderError,
  OrderNotFoundError,
  OrderPersistenceError,
} from '../domain/order-errors';

const ORDER_READER_TOKEN = Symbol.for('ORDER_READER');

const MAX_ORDER_ID_LENGTH = 128;
const MAX_PAGE_LIMIT = 100;

/**
 * Capacidad de paginación que exponen los adaptadores de lectura. El puerto
 * declara la búsqueda por identificador; el listado se resuelve de forma
 * estructural para no acoplar la aplicación a un adaptador concreto.
 */
interface PaginatedOrderReader {
  list(query: ListOrdersQuery): Promise<OrderPage>;
}

/**
 * Implementa las consultas de órdenes. La ausencia de una orden solicitada se
 * traduce al error de aplicación estable; una página sin resultados es una
 * respuesta válida y no un error.
 */
@Injectable()
export class OrdersQueryService {
  constructor(
    @Inject(ORDER_READER_TOKEN)
    private readonly orderReader: OrderReaderPort,
  ) {}

  async getOrder(orderId: string): Promise<Order> {
    const normalizedOrderId = this.requireOrderId(orderId);
    const order = await this.orderReader.findById(normalizedOrderId);

    if (!order) {
      throw new OrderNotFoundError(normalizedOrderId);
    }

    return order;
  }

  async listOrders(query: ListOrdersQuery = {}): Promise<OrderPage> {
    const normalizedQuery = this.normalizeQuery(query);
    const reader = this.requirePaginatedReader();
    const page = await reader.list(normalizedQuery);

    if (!page || !Array.isArray(page.items)) {
      return { items: [] };
    }

    return page.nextCursor
      ? { items: page.items, nextCursor: page.nextCursor }
      : { items: page.items };
  }

  private requirePaginatedReader(): PaginatedOrderReader {
    const candidate = this.orderReader as OrderReaderPort &
      Partial<PaginatedOrderReader>;

    if (typeof candidate.list !== 'function') {
      throw new OrderPersistenceError(
        'The configured order reader does not support paginated queries.',
      );
    }

    return candidate as PaginatedOrderReader;
  }

  private normalizeQuery(query: ListOrdersQuery): ListOrdersQuery {
    if (!query || typeof query !== 'object') {
      return {};
    }

    const normalized: ListOrdersQuery = {};

    if (query.limit !== undefined && query.limit !== null) {
      if (
        typeof query.limit !== 'number' ||
        !Number.isInteger(query.limit) ||
        query.limit < 1
      ) {
        throw new InvalidOrderError(
          'The limit must be a positive integer.',
        );
      }

      normalized.limit = Math.min(query.limit, MAX_PAGE_LIMIT);
    }

    if (query.cursor !== undefined && query.cursor !== null) {
      if (
        typeof query.cursor !== 'string' ||
        query.cursor.trim().length === 0
      ) {
        throw new InvalidOrderError(
          'The cursor must be a non-empty string when provided.',
        );
      }

      normalized.cursor = query.cursor.trim();
    }

    return normalized;
  }

  private requireOrderId(orderId: string): string {
    if (typeof orderId !== 'string') {
      throw new InvalidOrderError(
        'The orderId must be a non-empty string.',
      );
    }

    const normalized = orderId.trim();

    if (
      normalized.length === 0 ||
      normalized.length > MAX_ORDER_ID_LENGTH
    ) {
      throw new InvalidOrderError(
        `The orderId must contain between 1 and ${MAX_ORDER_ID_LENGTH} characters.`,
      );
    }

    return normalized;
  }
}