// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useRef, useState } from 'react';
import type { Order } from '../model/order';
import type { OrdersApi } from '../ports/orders-api';

type UseDeleteOrderResult = {
  remove(order: Order): Promise<void>;
  isDeleting: boolean;
  error: string | null;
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

  return 'No se pudo eliminar la orden.';
}

export function useDeleteOrder(api: OrdersApi): UseDeleteOrderResult {
  throw new Error('TODO(reto): useDeleteOrder');
}