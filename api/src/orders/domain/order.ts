import {
  InvalidOrderError,
  OrderVersionConflictError,
} from './order-errors';

export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderItemInput {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  currency: string;
  totalAmount: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  customerId: string;
  items: OrderItemInput[];
  currency: string;
}

export interface UpdateOrderInput {
  expectedVersion: number;
  customerId?: string;
  items?: OrderItemInput[];
  currency?: string;
  status?: 'CONFIRMED' | 'CANCELLED';
}

export interface ListOrdersQuery {
  limit?: number;
  cursor?: string;
}

export interface DeleteOrderQuery {
  version?: number;
}

export interface OrderPage {
  items: Order[];
  nextCursor?: string;
}

export interface OrderCreationContext {
  orderId: string;
  now: Date;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateTotalAmount(items: readonly OrderItem[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );

  return roundMoney(total);
}

function normalizeCurrency(currency: string): string {
  const normalized = currency?.trim().toUpperCase() ?? '';

  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidOrderError('Currency must be a three-letter ISO code.', [
      `Received currency: "${currency}".`,
    ]);
  }

  return normalized;
}

function normalizeItems(items: readonly OrderItemInput[]): OrderItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new InvalidOrderError('An order must contain at least one item.');
  }

  return items.map((item, index) => {
    const productId = item?.productId?.trim() ?? '';
    const productName = item?.productName?.trim() ?? '';
    const quantity = item?.quantity;
    const unitPrice = item?.unitPrice;

    if (productId.length === 0 || productName.length === 0) {
      throw new InvalidOrderError('Every item requires productId and productName.', [
        `Invalid item at position ${index}.`,
      ]);
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new InvalidOrderError('Item quantity must be a positive integer.', [
        `Invalid quantity for product ${productId}.`,
      ]);
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new InvalidOrderError('Item unitPrice must be a non-negative number.', [
        `Invalid unitPrice for product ${productId}.`,
      ]);
    }

    return {
      productId,
      productName,
      quantity,
      unitPrice: roundMoney(unitPrice),
    };
  });
}

function normalizeCustomerId(customerId: string): string {
  const normalized = customerId?.trim() ?? '';

  if (normalized.length === 0) {
    throw new InvalidOrderError('customerId is required.');
  }

  return normalized;
}

export function canTransitionOrderStatus(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  if (currentStatus === nextStatus) {
    return true;
  }

  if (currentStatus === 'PENDING') {
    return nextStatus === 'CONFIRMED' || nextStatus === 'CANCELLED';
  }

  if (currentStatus === 'CONFIRMED') {
    return nextStatus === 'CANCELLED';
  }

  return false;
}

export function createOrder(
  input: CreateOrderInput,
  context: OrderCreationContext,
): Order {
  const items = normalizeItems(input?.items ?? []);
  const timestamp = context.now.toISOString();

  return {
    id: context.orderId,
    customerId: normalizeCustomerId(input?.customerId),
    items,
    status: 'PENDING',
    currency: normalizeCurrency(input?.currency),
    totalAmount: calculateTotalAmount(items),
    version: 1,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function updateOrder(
  current: Order,
  input: UpdateOrderInput,
  now: Date,
): Order {
  if (!Number.isInteger(input?.expectedVersion) || input.expectedVersion < 1) {
    throw new InvalidOrderError('expectedVersion must be a positive integer.');
  }

  if (current.version !== input.expectedVersion) {
    throw new OrderVersionConflictError(
      current.id,
      input.expectedVersion,
      current.version,
    );
  }

  if (current.status === 'CANCELLED') {
    throw new InvalidOrderError('A cancelled order cannot be updated.');
  }

  const nextStatus = input.status ?? current.status;

  if (!canTransitionOrderStatus(current.status, nextStatus)) {
    throw new InvalidOrderError(
      `Order status cannot transition from ${current.status} to ${nextStatus}.`,
    );
  }

  const items =
    input.items === undefined ? current.items : normalizeItems(input.items);

  return {
    ...current,
    customerId:
      input.customerId === undefined
        ? current.customerId
        : normalizeCustomerId(input.customerId),
    items,
    status: nextStatus,
    currency:
      input.currency === undefined
        ? current.currency
        : normalizeCurrency(input.currency),
    totalAmount: calculateTotalAmount(items),
    version: current.version + 1,
    updatedAt: now.toISOString(),
  };
}

export function cancelOrder(
  current: Order,
  expectedVersion: number,
  now: Date,
): Order {
  return updateOrder(current, { expectedVersion, status: 'CANCELLED' }, now);
}