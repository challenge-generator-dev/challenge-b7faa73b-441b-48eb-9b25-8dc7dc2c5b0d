export type OrderErrorCode =
  | 'INVALID_ORDER'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_VERSION_CONFLICT'
  | 'ORDERS_TABLE_NOT_READY'
  | 'INVALID_ORDER_CURSOR'
  | 'ORDER_PERSISTENCE_ERROR';

export interface ApiError {
  statusCode: number;
  code: string;
  message: string;
  details?: string[];
}

export abstract class OrdersError extends Error {
  abstract readonly code: OrderErrorCode;
  abstract readonly statusCode: number;
  readonly details?: string[];

  protected constructor(message: string, details?: string[]) {
    super(message);
    this.name = new.target.name;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toApiError(): ApiError {
    return {
      statusCode: this.statusCode,
      code: this.code,
      message: this.message,
      ...(this.details && this.details.length > 0
        ? { details: [...this.details] }
        : {}),
    };
  }
}

export class InvalidOrderError extends OrdersError {
  readonly code = 'INVALID_ORDER';
  readonly statusCode = 400;

  constructor(message: string, details?: string[]) {
    super(message, details);
  }
}

export class OrderNotFoundError extends OrdersError {
  readonly code = 'ORDER_NOT_FOUND';
  readonly statusCode = 404;
  readonly orderId: string;

  constructor(orderId: string) {
    super(`Order ${orderId} was not found.`);
    this.orderId = orderId;
  }
}

export class OrderVersionConflictError extends OrdersError {
  readonly code = 'ORDER_VERSION_CONFLICT';
  readonly statusCode = 409;
  readonly orderId: string;
  readonly expectedVersion: number;
  readonly currentVersion: number;

  constructor(
    orderId: string,
    expectedVersion: number,
    currentVersion: number,
  ) {
    super(
      `Order ${orderId} was modified by another request. Expected version ${expectedVersion}, current version ${currentVersion}.`,
      [
        `Expected version: ${expectedVersion}.`,
        `Current version: ${currentVersion}.`,
      ],
    );
    this.orderId = orderId;
    this.expectedVersion = expectedVersion;
    this.currentVersion = currentVersion;
  }
}

export class OrdersTableNotReadyError extends OrdersError {
  readonly code = 'ORDERS_TABLE_NOT_READY';
  readonly statusCode = 503;
  readonly tableName: string;
  readonly tableStatus: string;

  constructor(tableName: string, tableStatus: string) {
    super(
      `Orders table ${tableName} is not ready (status: ${tableStatus}).`,
    );
    this.tableName = tableName;
    this.tableStatus = tableStatus;
  }
}

export class InvalidOrderCursorError extends OrdersError {
  readonly code = 'INVALID_ORDER_CURSOR';
  readonly statusCode = 400;

  constructor(message = 'The pagination cursor is invalid or has expired.') {
    super(message);
  }
}

export class OrderPersistenceError extends OrdersError {
  readonly code = 'ORDER_PERSISTENCE_ERROR';
  readonly statusCode = 500;

  constructor(
    message = 'The order could not be persisted due to a storage error.',
  ) {
    super(message);
  }
}

export function isOrdersError(error: unknown): error is OrdersError {
  return error instanceof OrdersError;
}

export function toApiError(
  error: unknown,
  fallbackMessage = 'An unexpected error occurred while processing the order.',
): ApiError {
  if (isOrdersError(error)) {
    return error.toApiError();
  }

  return {
    statusCode: 500,
    code: 'INTERNAL_ERROR',
    message: fallbackMessage,
  };
}