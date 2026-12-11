// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { UpdateCommand } from '@aws-sdk/lib-dynamodb';

import { Clock } from '../../application/ports/identity-and-time.ports';
import { OrderUpdaterPort } from '../../application/ports/order-updater.port';
import {
  InvalidOrderError,
  OrderPersistenceError,
  OrdersError,
  OrderVersionConflictError,
} from '../../domain/order-errors';
import {
  Order,
  OrderItem,
  OrderStatus,
  UpdateOrderInput,
} from '../../domain/order';
import { OrdersTableConfig } from '../config/orders-table.config';
import { DynamoDbClient } from './orders-table.gateway';

const ALLOWED_UPDATE_FIELDS = new Set([
  'expectedVersion',
  'customerId',
  'items',
  'currency',
  'status',
]);

const IMMUTABLE_FIELDS = new Set([
  'id',
  'orderId',
  'createdAt',
  'updatedAt',
  'version',
  'totalAmount',
]);

interface MutableChanges {
  customerId?: string;
  items?: OrderItem[];
  currency?: string;
  status?: 'CONFIRMED' | 'CANCELLED';
  totalAmount?: number;
}

interface UpdateExpressionParts {
  condition: string;
  update: string;
  names: Record<string, string>;
  values: Record<string, unknown>;
}

export class DynamoOrderUpdater implements OrderUpdaterPort {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
    private readonly clock: Clock,
  ) {}

  async update(
    orderId: string,
    input: UpdateOrderInput,
    expectedVersion: number,
  ): Promise<Order> {
    throw new Error('TODO(reto): update');
  }
}

function assertAllowedUpdateFields(input: UpdateOrderInput): void {
  if (!isRecord(input)) {
    throw new InvalidOrderError('The update payload must be an object.');
  }

  for (const field of Object.keys(input)) {
    if (ALLOWED_UPDATE_FIELDS.has(field)) {
      continue;
    }

    const reason = IMMUTABLE_FIELDS.has(field)
      ? `Field ${field} is immutable and cannot be updated.`
      : `Field ${field} is not allowed in an order update.`;

    throw new InvalidOrderError(reason, [reason]);
  }
}

function resolveExpectedVersion(
  input: UpdateOrderInput,
  expectedVersion: number,
): number {
  const rawArgument: unknown = expectedVersion;
  const rawDeclared: unknown = input.expectedVersion;
  const argument = readPositiveInteger(rawArgument);
  const declared = readPositiveInteger(rawDeclared);

  if (
    rawArgument !== undefined &&
    rawArgument !== null &&
    argument === undefined
  ) {
    throw new InvalidOrderError('expectedVersion must be a positive integer.', [
      'expectedVersion must be greater than zero.',
    ]);
  }

  if (
    rawDeclared !== undefined &&
    rawDeclared !== null &&
    declared === undefined
  ) {
    throw new InvalidOrderError('expectedVersion must be a positive integer.', [
      'expectedVersion must be greater than zero.',
    ]);
  }

  if (
    argument !== undefined &&
    declared !== undefined &&
    argument !== declared
  ) {
    throw new InvalidOrderError(
      'The expectedVersion argument does not match the update payload.',
      ['Use a single expectedVersion value for the update.'],
    );
  }

  const resolved = argument ?? declared;
  if (resolved === undefined) {
    throw new InvalidOrderError('expectedVersion is required.', [
      'Provide the version observed by the caller before updating.',
    ]);
  }

  return resolved;
}

function readChanges(input: UpdateOrderInput): MutableChanges {
  const changes: MutableChanges = {};
  let hasChanges = false;

  if (input.customerId !== undefined) {
    changes.customerId = readRequiredText(
      input.customerId,
      'customerId',
    );
    hasChanges = true;
  }

  if (input.items !== undefined) {
    const items = readOrderItems(input.items);
    changes.items = items;
    changes.totalAmount = calculateTotal(items);
    hasChanges = true;
  }

  if (input.currency !== undefined) {
    changes.currency = readCurrency(input.currency);
    hasChanges = true;
  }

  if (input.status !== undefined) {
    changes.status = readUpdatableStatus(input.status);
    hasChanges = true;
  }

  if (!hasChanges) {
    throw new InvalidOrderError(
      'At least one mutable field must be provided.',
      ['Provide customerId, items, currency or status.'],
    );
  }

  return changes;
}

function readRequiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`${field} must be a non-empty string.`, [
      `${field} is required.`,
    ]);
  }

  return value.trim();
}

function readCurrency(value: unknown): string {
  if (typeof value !== 'string' || !/^[A-Za-z]{3}$/.test(value.trim())) {
    throw new InvalidOrderError('currency must be a three-letter ISO code.', [
      'currency must contain exactly three letters.',
    ]);
  }

  return value.trim().toUpperCase();
}

function readUpdatableStatus(value: unknown): 'CONFIRMED' | 'CANCELLED' {
  if (value !== 'CONFIRMED' && value !== 'CANCELLED') {
    throw new InvalidOrderError(
      'status must be CONFIRMED or CANCELLED.',
      ['Only CONFIRMED and CANCELLED are valid target statuses.'],
    );
  }

  return value;
}

function readOrderItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InvalidOrderError('items must contain at least one item.', [
      'items must not be empty.',
    ]);
  }

  return value.map((item, index) => readOrderItem(item, index));
}

function readOrderItem(value: unknown, index: number): OrderItem {
  if (!isRecord(value)) {
    throw new InvalidOrderError(`items[${index}] must be an object.`);
  }

  const productId = readRequiredText(
    value.productId,
    `items[${index}].productId`,
  );
  const productName = readRequiredText(
    value.productName,
    `items[${index}].productName`,
  );

  if (
    typeof value.quantity !== 'number' ||
    !Number.isInteger(value.quantity) ||
    value.quantity <= 0
  ) {
    throw new InvalidOrderError(
      `items[${index}].quantity must be a positive integer.`,
      ['quantity must be greater than zero.'],
    );
  }

  if (
    typeof value.unitPrice !== 'number' ||
    !Number.isFinite(value.unitPrice) ||
    value.unitPrice < 0
  ) {
    throw new InvalidOrderError(
      `items[${index}].unitPrice must be a non-negative number.`,
      ['unitPrice must be zero or greater.'],
    );
  }

  return {
    productId,
    productName,
    quantity: value.quantity,
    unitPrice: roundMoney(value.unitPrice),
  };
}

function calculateTotal(items: OrderItem[]): number {
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  return roundMoney(total);
}

function readClockTimestamp(clock: Clock): string {
  const now: unknown = clock.now();

  if (now instanceof Date && !Number.isNaN(now.getTime())) {
    return now.toISOString();
  }

  if (typeof now === 'string') {
    const parsed = new Date(now);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  throw new OrderPersistenceError(
    'The system clock returned an invalid timestamp.',
  );
}

function requireTableName(config: OrdersTableConfig): string {
  const tableName = config?.tableName;

  if (typeof tableName !== 'string' || tableName.trim().length === 0) {
    throw new OrderPersistenceError('The orders table is not configured.');
  }

  return tableName.trim();
}

function buildUpdateExpression(
  changes: MutableChanges,
  expectedVersion: number,
  updatedAt: string,
): UpdateExpressionParts {
  const names: Record<string, string> = {
    '#orderId': 'orderId',
    '#version': 'version',
    '#updatedAt': 'updatedAt',
  };
  const values: Record<string, unknown> = {
    ':expectedVersion': expectedVersion,
    ':nextVersion': expectedVersion + 1,
    ':updatedAt': updatedAt,
  };
  const assignments = ['#version = :nextVersion', '#updatedAt = :updatedAt'];

  if (changes.customerId !== undefined) {
    names['#customerId'] = 'customerId';
    values[':customerId'] = changes.customerId;
    assignments.push('#customerId = :customerId');
  }

  if (changes.items !== undefined) {
    names['#items'] = 'items';
    values[':items'] = changes.items;
    assignments.push('#items = :items');
  }

  if (changes.totalAmount !== undefined) {
    names['#totalAmount'] = 'totalAmount';
    values[':totalAmount'] = changes.totalAmount;
    assignments.push('#totalAmount = :totalAmount');
  }

  if (changes.currency !== undefined) {
    names['#currency'] = 'currency';
    values[':currency'] = changes.currency;
    assignments.push('#currency = :currency');
  }

  if (changes.status !== undefined) {
    names['#status'] = 'status';
    values[':status'] = changes.status;
    assignments.push('#status = :status');
  }

  return {
    condition: 'attribute_exists(#orderId) AND #version = :expectedVersion',
    update: `SET ${assignments.join(', ')}`,
    names,
    values,
  };
}

function toOrder(
  value: unknown,
  fallbackOrderId: string,
  fallbackVersion: number,
  fallbackUpdatedAt: string,
): Order {
  if (!isRecord(value)) {
    throw new OrderPersistenceError(
      'The storage response did not include the updated order.',
    );
  }

  const customerId = readStoredText(value.customerId);
  const currency = readStoredText(value.currency);
  const createdAt = readStoredText(value.createdAt);

  if (
    customerId === undefined ||
    currency === undefined ||
    createdAt === undefined ||
    !Array.isArray(value.items)
  ) {
    throw new OrderPersistenceError(
      'The stored order has an invalid shape.',
    );
  }

  const items = value.items.map((item, index) =>
    readStoredOrderItem(item, index),
  );
  const id =
    readStoredText(value.orderId) ??
    readStoredText(value.id) ??
    fallbackOrderId;

  return {
    id,
    customerId,
    items,
    status: readStoredStatus(value.status),
    currency,
    totalAmount:
      readStoredMoney(value.totalAmount) ?? calculateTotal(items),
    version: readStoredVersion(value.version) ?? fallbackVersion,
    createdAt,
    updatedAt: readStoredText(value.updatedAt) ?? fallbackUpdatedAt,
  };
}

function readStoredOrderItem(value: unknown, index: number): OrderItem {
  if (!isRecord(value)) {
    throw new OrderPersistenceError(
      `The stored order item at index ${index} is invalid.`,
    );
  }

  const productId = readStoredText(value.productId);
  const productName = readStoredText(value.productName);
  const unitPrice = readStoredMoney(value.unitPrice);

  if (
    productId === undefined ||
    productName === undefined ||
    typeof value.quantity !== 'number' ||
    !Number.isInteger(value.quantity) ||
    value.quantity <= 0 ||
    unitPrice === undefined
  ) {
    throw new OrderPersistenceError(
      `The stored order item at index ${index} is invalid.`,
    );
  }

  return {
    productId,
    productName,
    quantity: value.quantity,
    unitPrice,
  };
}

function readStoredStatus(value: unknown): OrderStatus {
  if (value === 'PENDING' || value === 'CONFIRMED' || value === 'CANCELLED') {
    return value;
  }

  throw new OrderPersistenceError('The stored order has an invalid status.');
}

function readStoredText(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length === 0 ? undefined : normalized;
}

function readStoredMoney(value: unknown): number | undefined {
  const numeric =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim().length > 0
        ? Number(value)
        : Number.NaN;

  if (!Number.isFinite(numeric) || numeric < 0) {
    return undefined;
  }

  return roundMoney(numeric);
}

function readStoredVersion(value: unknown): number | undefined {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1
    ? value
    : undefined;
}

function readPositiveInteger(value: unknown): number | undefined {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1
    ? value
    : undefined;
}

function isConditionalCheckFailed(error: unknown): boolean {
  const record = asRecord(error);
  if (!record) {
    return false;
  }

  return [record.name, record.code, record.Code, record.__type].some(
    (candidate) =>
      typeof candidate === 'string' &&
      (candidate === 'ConditionalCheckFailedException' ||
        candidate.endsWith('#ConditionalCheckFailedException')),
  );
}

function readFailureVersion(error: unknown): number | undefined {
  const record = asRecord(error);
  if (!record) {
    return undefined;
  }

  const item = asRecord(record.Item) ?? asRecord(record.item);
  return item ? readStoredVersion(item.version) : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return isRecord(value) ? value : undefined;
}

function attachCause<T extends Error>(error: T, cause: unknown): T {
  Object.defineProperty(error, 'cause', {
    configurable: true,
    enumerable: false,
    value: cause,
    writable: false,
  });

  return error;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}