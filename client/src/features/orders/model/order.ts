export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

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

export interface TableReadiness {
  ready: boolean;
  tableName: string;
  status: string;
  message: string;
}

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
];

export const DEFAULT_CURRENCY = 'USD';

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotal(items: readonly OrderItemInput[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );
  return roundMoney(total);
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOrderItem(value: unknown): value is OrderItem {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.productId === 'string' &&
    typeof value.productName === 'string' &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    typeof value.unitPrice === 'number' &&
    Number.isFinite(value.unitPrice)
  );
}

export function isOrder(value: unknown): value is Order {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.customerId === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(isOrderItem) &&
    isOrderStatus(value.status) &&
    typeof value.currency === 'string' &&
    typeof value.totalAmount === 'number' &&
    Number.isFinite(value.totalAmount) &&
    typeof value.version === 'number' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export function isOrderPage(value: unknown): value is OrderPage {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    return false;
  }

  const hasValidCursor =
    value.nextCursor === undefined || typeof value.nextCursor === 'string';

  return value.items.every(isOrder) && hasValidCursor;
}

export function isTableReadiness(value: unknown): value is TableReadiness {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.ready === 'boolean' &&
    typeof value.tableName === 'string' &&
    typeof value.status === 'string' &&
    typeof value.message === 'string'
  );
}