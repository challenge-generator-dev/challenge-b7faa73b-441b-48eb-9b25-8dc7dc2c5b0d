// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';

import { OrderDeleterPort } from '../../application/ports/order-deleter.port';
import {
  InvalidOrderError,
  OrderNotFoundError,
  OrderPersistenceError,
  OrdersError,
  OrderVersionConflictError,
} from '../../domain/order-errors';
import { OrdersTableConfig } from '../config/orders-table.config';
import { DynamoDbClient } from './orders-table.gateway';

const DEFAULT_DELETION_ERROR_MESSAGE =
  'The order could not be deleted because the storage dependency is unavailable.';

export class OrderDeletionError extends OrderPersistenceError {
  constructor(message: string = DEFAULT_DELETION_ERROR_MESSAGE, cause?: unknown) {
    super(message);
    this.name = 'OrderDeletionError';

    if (cause !== undefined) {
      Object.defineProperty(this, 'cause', {
        configurable: true,
        enumerable: false,
        value: cause,
        writable: false,
      });
    }
  }
}

export class DynamoOrderDeleter implements OrderDeleterPort {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
  ) {}

  async delete(orderId: string, expectedVersion?: number): Promise<void> {
    throw new Error('TODO(reto): delete');
  }
}

function readRequiredOrderId(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError('orderId must be a non-empty string.', [
      'orderId is required.',
    ]);
  }

  return value.trim();
}

function readOptionalVersion(value: unknown): number | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1
  ) {
    throw new InvalidOrderError('version must be a positive integer.', [
      'version must be greater than zero when it is provided.',
    ]);
  }

  return value;
}

function requireTableName(config: OrdersTableConfig): string {
  const tableName = config?.tableName;

  if (typeof tableName !== 'string' || tableName.trim().length === 0) {
    throw new OrderPersistenceError('The orders table is not configured.');
  }

  return tableName.trim();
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
  if (!item) {
    return undefined;
  }

  const version = item.version;
  return typeof version === 'number' &&
    Number.isInteger(version) &&
    version >= 1
    ? version
    : undefined;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}