import { loadRuntimeConfig, resolveApiUrl, withQueryString } from '../../app/runtime-config';
import type { HttpQueryValue, HttpRuntimeConfig } from '../../app/runtime-config';
import {
  isOrder,
  isOrderPage,
  isTableReadiness,
} from '../../features/orders/model/order';
import type {
  CreateOrderInput,
  DeleteOrderQuery,
  ListOrdersQuery,
  Order,
  OrderPage,
  TableReadiness,
  UpdateOrderInput,
} from '../../features/orders/model/order';
import type { OrdersApi } from '../../features/orders/ports/orders-api';
import {
  ApiHttpError,
  normalizeHttpError,
  toApiHttpError,
} from './api-error';

interface RequestOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  query?: Readonly<Record<string, HttpQueryValue>>;
  body?: unknown;
}

type JsonParseResult =
  | { success: true; value: unknown }
  | { success: false };

function parseJson(rawBody: string): JsonParseResult {
  if (rawBody.trim().length === 0) {
    return { success: true, value: undefined };
  }

  try {
    return { success: true, value: JSON.parse(rawBody) as unknown };
  } catch {
    return { success: false };
  }
}

function invalidResponse(resource: string): ApiHttpError {
  return new ApiHttpError({
    statusCode: 0,
    code: 'INVALID_RESPONSE',
    message: `El servicio devolvió una respuesta inválida para ${resource}.`,
  });
}

function ensureOrderId(orderId: string): string {
  const normalized = orderId.trim();
  if (normalized.length === 0) {
    throw new ApiHttpError({
      statusCode: 0,
      code: 'INVALID_ORDER_ID',
      message: 'El identificador de la orden es obligatorio.',
    });
  }
  return normalized;
}

export class HttpOrdersApi implements OrdersApi {
  private readonly config: HttpRuntimeConfig;

  constructor(config: HttpRuntimeConfig = loadRuntimeConfig()) {
    this.config = config;
  }

  async checkOrdersTableReadiness(): Promise<TableReadiness> {
    return this.request(
      { method: 'GET', path: this.config.readinessPath },
      (payload) => {
        if (!isTableReadiness(payload)) {
          throw invalidResponse('la disponibilidad de la tabla');
        }
        return payload;
      },
    );
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    return this.request(
      {
        method: 'POST',
        path: this.config.ordersPath,
        body: input,
      },
      (payload) => this.parseOrder(payload, 'la creación de la orden'),
    );
  }

  async listOrders(query: ListOrdersQuery = {}): Promise<OrderPage> {
    return this.request(
      {
        method: 'GET',
        path: this.config.ordersPath,
        query: { limit: query.limit, cursor: query.cursor },
      },
      (payload) => {
        if (!isOrderPage(payload)) {
          throw invalidResponse('el listado de órdenes');
        }
        return payload;
      },
    );
  }

  async getOrder(orderId: string): Promise<Order> {
    return this.request(
      { method: 'GET', path: this.orderPath(orderId) },
      (payload) => this.parseOrder(payload, 'la consulta de la orden'),
    );
  }

  async updateOrder(
    orderId: string,
    input: UpdateOrderInput,
  ): Promise<Order> {
    return this.request(
      {
        method: 'PATCH',
        path: this.orderPath(orderId),
        body: input,
      },
      (payload) => this.parseOrder(payload, 'la actualización de la orden'),
    );
  }

  async deleteOrder(
    orderId: string,
    query: DeleteOrderQuery = {},
  ): Promise<void> {
    await this.request(
      {
        method: 'DELETE',
        path: this.orderPath(orderId),
        query: { version: query.version },
      },
      () => undefined,
    );
  }

  private parseOrder(payload: unknown, resource: string): Order {
    if (!isOrder(payload)) {
      throw invalidResponse(resource);
    }
    return payload;
  }

  private orderPath(orderId: string): string {
    const basePath = this.config.ordersPath.replace(/\/+$/, '');
    return `${basePath}/${encodeURIComponent(ensureOrderId(orderId))}`;
  }

  private buildHeaders(hasBody: boolean): Record<string, string> {
    const headers: Record<string, string> = {
      ...this.config.defaultHeaders,
    };

    if (hasBody) {
      headers['Content-Type'] = 'application/json';
    }

    return headers;
  }

  private async request<T>(
    options: RequestOptions,
    parsePayload: (payload: unknown) => T,
  ): Promise<T> {
    const baseUrl = resolveApiUrl(this.config.baseUrl, options.path);
    const url = withQueryString(baseUrl, options.query ?? {});
    const hasBody = options.body !== undefined;
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      this.config.timeoutMs,
    );

    try {
      const response = await fetch(url, {
        method: options.method,
        headers: this.buildHeaders(hasBody),
        body: hasBody ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      if (response.status === 204) {
        return parsePayload(undefined);
      }

      const rawBody = await response.text();
      const parsedBody = parseJson(rawBody);

      if (!response.ok) {
        const payload = parsedBody.success ? parsedBody.value : undefined;
        throw toApiHttpError(payload, {
          statusCode: response.status,
          code:
            response.status === 409
              ? 'VERSION_CONFLICT'
              : `HTTP_${response.status}`,
          message:
            response.statusText.length > 0
              ? response.statusText
              : `La solicitud falló con estado ${response.status}.`,
        });
      }

      if (!parsedBody.success) {
        throw invalidResponse('la operación solicitada');
      }

      return parsePayload(parsedBody.value);
    } catch (error) {
      throw normalizeHttpError(error);
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

export function createHttpOrdersApi(
  config?: HttpRuntimeConfig,
): OrdersApi {
  return new HttpOrdersApi(config);
}