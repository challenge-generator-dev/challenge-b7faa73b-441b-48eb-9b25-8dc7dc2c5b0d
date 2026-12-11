// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Order } from '../model/order';
import type { OrdersApi } from '../ports/orders-api';

type UseOrdersResult = {
  orders: Order[];
  selected: Order | null;
  isLoading: boolean;
  error: string | null;
  reload(): Promise<void>;
  select(orderId: string): Promise<void>;
};

function resolveErrorMessage(caught: unknown): string {
  if (caught instanceof Error && caught.message.trim().length > 0) {
    return caught.message;
  }

  if (typeof caught === 'string' && caught.trim().length > 0) {
    return caught;
  }

  if (typeof caught === 'object' && caught !== null && 'message' in caught) {
    const message = (caught as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return 'No se pudieron cargar las órdenes.';
}

export function useOrders(api: OrdersApi): UseOrdersResult {
  throw new Error('TODO(reto): useOrders');
}