// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useRef, useState } from 'react';
import type { Order, UpdateOrderInput } from '../model/order';
import type { OrdersApi } from '../ports/orders-api';

type UseUpdateOrderResult = {
  draft: UpdateOrderInput | null;
  beginEdit(order: Order): void;
  change(patch: UpdateOrderInput): void;
  save(): Promise<void>;
  isSaving: boolean;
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

  return 'No se pudo actualizar la orden.';
}

function cloneDraft(draft: UpdateOrderInput): UpdateOrderInput {
  return {
    ...draft,
    items: draft.items?.map((item) => ({ ...item })),
  };
}

export function useUpdateOrder(api: OrdersApi): UseUpdateOrderResult {
  throw new Error('TODO(reto): useUpdateOrder');
}