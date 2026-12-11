import type {
  CreateOrderInput,
  DeleteOrderQuery,
  ListOrdersQuery,
  Order,
  OrderPage,
  TableReadiness,
  UpdateOrderInput,
} from '../model/order';

export interface OrdersApi {
  checkOrdersTableReadiness(): Promise<TableReadiness>;
  createOrder(input: CreateOrderInput): Promise<Order>;
  listOrders(query?: ListOrdersQuery): Promise<OrderPage>;
  getOrder(orderId: string): Promise<Order>;
  updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order>;
  deleteOrder(orderId: string, query?: DeleteOrderQuery): Promise<void>;
}

export interface OrdersApiRequestBody {
  createOrder: CreateOrderInput;
  updateOrder: UpdateOrderInput;
}

export interface OrdersApiResponseBody {
  createOrder: Order;
  listOrders: OrderPage;
  getOrder: Order;
  updateOrder: Order;
  deleteOrder: undefined;
  checkOrdersTableReadiness: TableReadiness;
}

export interface OrdersApiRequestQuery {
  listOrders: ListOrdersQuery;
  deleteOrder: DeleteOrderQuery;
}

export const ORDERS_API_OPERATIONS = {
  checkOrdersTableReadiness: { method: 'GET', path: '/health/ready' },
  createOrder: { method: 'POST', path: '/orders' },
  listOrders: { method: 'GET', path: '/orders' },
  getOrder: { method: 'GET', path: '/orders/{orderId}' },
  updateOrder: { method: 'PATCH', path: '/orders/{orderId}' },
  deleteOrder: { method: 'DELETE', path: '/orders/{orderId}' },
} as const;