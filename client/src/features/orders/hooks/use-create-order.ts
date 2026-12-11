// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useRef, useState } from 'react';
import type { CreateOrderInput, Order } from '../model/order';
import type { OrdersApi } from '../ports/orders-api';

type UseCreateOrderResult = {
  values: CreateOrderInput;
  setValues(patch: Partial<CreateOrderInput>): void;
  submit(): Promise<void>;
  created: Order | null;
  isSubmitting: boolean;
  error: string | null;
};

function createEmptyDraft(): CreateOrderInput {
  return {
    customerId: '',
    items: [],
    currency: 'USD',
  };
}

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

  return 'No se pudo crear la orden.';
}

export function useCreateOrder(api: OrdersApi): UseCreateOrderResult {
  throw new Error('TODO(reto): useCreateOrder');
}