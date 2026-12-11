// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { PutCommand } from '@aws-sdk/lib-dynamodb';

import { OrderCreatorPort } from '../../application/ports/order-creator.port';
import {
  CreateOrderInput,
  Order,
  OrderItem,
  OrderItemInput,
} from '../../domain/order';
import {
  InvalidOrderError,
  OrderPersistenceError,
} from '../../domain/order-errors';
import { OrdersTableConfig } from '../config/orders-table.config';

export interface DynamoDbClient {
  send(command: any): Promise<any>;
}

export interface OrderIdGenerator {
  generate?(): string;
  nextId?(): string;
  generateId?(): string;
}

export interface Clock {
  now?(): Date | string;
  nowIso?(): string;
}

const DEFAULT_ORDER_ENTITY_TYPE = 'ORDER';

export class OrderAlreadyExistsError extends Error {
  readonly code = 'ORDER_ALREADY_EXISTS';
  readonly statusCode = 409;
  readonly orderId: string;

  constructor(orderId: string) {
    super(`An order with id ${orderId} already exists.`);
    this.name = 'OrderAlreadyExistsError';
    this.orderId = orderId;
  }
}

/**
 * Adaptador de persistencia que construye la orden inicial y la escribe con
 * una condicion de no existencia para no sobrescribir un identificador previo.
 */
export class DynamoOrderCreator implements OrderCreatorPort {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
    private readonly ids: OrderIdGenerator,
    private readonly clock: Clock,
  ) {}

  async create(input: CreateOrderInput): Promise<Order>;
  async create(order: Order): Promise<void>;
  async create(input: CreateOrderInput | Order): Promise<Order | void> {
    throw new Error('TODO(reto): create');
  }

  private buildOrder(input: CreateOrderInput): Order {
    throw new Error('TODO(reto): buildOrder');
  }

  private readOrderId(): string {
    throw new Error('TODO(reto): readOrderId');
  }

  private readTimestamp(): string {
    throw new Error('TODO(reto): readTimestamp');
  }

  private async persist(order: Order): Promise<void> {
    throw new Error('TODO(reto): persist');
  }
}

function readRequiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`The field ${field} is required.`);
  }

  return value.trim();
}

function readCurrency(value: unknown): string {
  if (typeof value !== 'string' || !/^[A-Za-z]{3}$/.test(value.trim())) {
    throw new InvalidOrderError(
      'The currency must be a three-letter ISO code.',
    );
  }

  return value.trim().toUpperCase();
}

function readItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InvalidOrderError(
      'The order must contain at least one item.',
    );
  }

  return value.map((item, index) => readItem(item, index));
}

function readItem(raw: unknown, index: number): OrderItem {
  if (typeof raw !== 'object' || raw === null) {
    throw new InvalidOrderError(`The item at position ${index} is invalid.`);
  }

  const candidate = raw as Partial<OrderItemInput>;
  const productId = readRequiredString(
    candidate.productId,
    `items[${index}].productId`,
  );
  const productName = readRequiredString(
    candidate.productName,
    `items[${index}].productName`,
  );

  if (
    typeof candidate.quantity !== 'number' ||
    !Number.isInteger(candidate.quantity) ||
    candidate.quantity <= 0
  ) {
    throw new InvalidOrderError(
      `The item at position ${index} must have a quantity greater than zero.`,
    );
  }

  if (
    typeof candidate.unitPrice !== 'number' ||
    !Number.isFinite(candidate.unitPrice) ||
    candidate.unitPrice < 0
  ) {
    throw new InvalidOrderError(
      `The item at position ${index} must have a unit price greater than or equal to zero.`,
    );
  }

  return {
    productId,
    productName,
    quantity: candidate.quantity,
    unitPrice: roundMoney(candidate.unitPrice),
  };
}

function calculateTotal(items: OrderItem[]): number {
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  return roundMoney(total);
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isPersistedOrder(
  value: CreateOrderInput | Order,
): value is Order {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<Order>;

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.version === 'number' &&
    typeof candidate.status === 'string' &&
    typeof candidate.totalAmount === 'number' &&
    Array.isArray(candidate.items)
  );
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