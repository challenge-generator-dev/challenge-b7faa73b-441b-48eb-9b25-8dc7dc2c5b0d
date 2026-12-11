import { z } from 'zod';
import { DEFAULT_CURRENCY } from './order';
import type {
  CreateOrderInput,
  OrderItemInput,
  UpdateOrderInput,
} from './order';

export interface OrderItemFormValue {
  productId: string;
  productName: string;
  quantity: string;
  unitPrice: string;
}

export interface OrderFormValues {
  customerId: string;
  currency: string;
  items: OrderItemFormValue[];
}

export interface OrderItemFormErrors {
  productId?: string;
  productName?: string;
  quantity?: string;
  unitPrice?: string;
}

export interface OrderFormErrors {
  customerId?: string;
  currency?: string;
  items?: string;
  itemErrors: OrderItemFormErrors[];
}

export interface ValidOrderForm {
  customerId: string;
  currency: string;
  items: OrderItemInput[];
}

export type OrderFormValidationResult =
  | { success: true; data: ValidOrderForm }
  | { success: false; errors: OrderFormErrors };

interface ValidationIssue {
  readonly path: readonly unknown[];
  readonly message: string;
  readonly code?: string;
}

const orderItemDraftSchema = z.object({
  productId: z
    .string()
    .trim()
    .min(1, 'El identificador del producto es obligatorio.')
    .max(64, 'El identificador del producto es demasiado largo.'),
  productName: z
    .string()
    .trim()
    .min(1, 'El nombre del producto es obligatorio.')
    .max(160, 'El nombre del producto es demasiado largo.'),
  quantity: z
    .number()
    .refine(Number.isFinite, 'La cantidad debe ser un número válido.')
    .refine(Number.isInteger, 'La cantidad debe ser un número entero.')
    .refine((value) => value > 0, 'La cantidad debe ser mayor que cero.'),
  unitPrice: z
    .number()
    .refine(Number.isFinite, 'El precio unitario debe ser un número válido.')
    .refine(
      (value) => value >= 0,
      'El precio unitario no puede ser negativo.',
    ),
});

const orderDraftSchema = z.object({
  customerId: z
    .string()
    .trim()
    .min(1, 'El identificador del cliente es obligatorio.')
    .max(80, 'El identificador del cliente es demasiado largo.'),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'La moneda debe tener tres letras ISO.')
    .transform((value) => value.toUpperCase()),
  items: z
    .array(orderItemDraftSchema)
    .min(1, 'Agrega al menos un ítem a la orden.'),
});

export class OrderFormValidationError extends Error {
  readonly errors: OrderFormErrors;

  constructor(errors: OrderFormErrors) {
    super('El formulario de la orden contiene datos inválidos.');
    this.name = 'OrderFormValidationError';
    this.errors = errors;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function createEmptyOrderItemFormValue(): OrderItemFormValue {
  return {
    productId: '',
    productName: '',
    quantity: '1',
    unitPrice: '0',
  };
}

export function createEmptyOrderForm(
  currency: string = DEFAULT_CURRENCY,
): OrderFormValues {
  return {
    customerId: '',
    currency,
    items: [createEmptyOrderItemFormValue()],
  };
}

function parseNumericInput(rawValue: string): number {
  const normalized = rawValue.trim().replace(',', '.');
  if (normalized.length === 0) {
    return Number.NaN;
  }
  return Number(normalized);
}

function fallbackItemMessage(field: string): string | undefined {
  if (field === 'quantity') {
    return 'La cantidad debe ser un número entero mayor que cero.';
  }
  if (field === 'unitPrice') {
    return 'El precio unitario debe ser un número mayor o igual que cero.';
  }
  return undefined;
}

function mapIssues(
  issues: readonly ValidationIssue[],
  itemCount: number,
): OrderFormErrors {
  const errors: OrderFormErrors = {
    itemErrors: Array.from({ length: itemCount }, () => ({})),
  };

  for (const issue of issues) {
    const [root, index, field] = issue.path;

    if (root === 'customerId') {
      errors.customerId = errors.customerId ?? issue.message;
      continue;
    }

    if (root === 'currency') {
      errors.currency = errors.currency ?? issue.message;
      continue;
    }

    if (root === 'items' && typeof index !== 'number') {
      errors.items = errors.items ?? issue.message;
      continue;
    }

    if (
      root === 'items' &&
      typeof index === 'number' &&
      typeof field === 'string' &&
      errors.itemErrors[index]
    ) {
      const itemErrors = errors.itemErrors[index];
      const key = field as keyof OrderItemFormErrors;
      const message =
        issue.code === 'invalid_type'
          ? (fallbackItemMessage(field) ?? issue.message)
          : issue.message;
      itemErrors[key] = itemErrors[key] ?? message;
    }
  }

  return errors;
}

export function parseOrderForm(
  values: OrderFormValues,
): OrderFormValidationResult {
  const draft = {
    customerId: values.customerId,
    currency: values.currency,
    items: values.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: parseNumericInput(item.quantity),
      unitPrice: parseNumericInput(item.unitPrice),
    })),
  };

  const result = orderDraftSchema.safeParse(draft);

  if (!result.success) {
    return {
      success: false,
      errors: mapIssues(result.error.issues, values.items.length),
    };
  }

  return {
    success: true,
    data: {
      customerId: result.data.customerId,
      currency: result.data.currency,
      items: result.data.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    },
  };
}

/**
 * Valida el borrador y devuelve la orden lista para enviar.
 * Si hay errores lanza OrderFormValidationError con el detalle por campo.
 */
export function validateOrderInput(values: OrderFormValues): ValidOrderForm {
  const result = parseOrderForm(values);
  if (!result.success) {
    throw new OrderFormValidationError(result.errors);
  }
  return result.data;
}

export function validateOrderForm(values: OrderFormValues): OrderFormErrors {
  const result = parseOrderForm(values);
  return result.success ? { itemErrors: [] } : result.errors;
}

export function hasOrderFormErrors(errors: OrderFormErrors): boolean {
  if (errors.customerId || errors.currency || errors.items) {
    return true;
  }
  return errors.itemErrors.some((itemErrors) =>
    Object.values(itemErrors).some(Boolean),
  );
}

export function buildCreateOrderInput(
  values: OrderFormValues,
): CreateOrderInput {
  const result = parseOrderForm(values);
  if (!result.success) {
    throw new OrderFormValidationError(result.errors);
  }

  return {
    customerId: result.data.customerId,
    currency: result.data.currency,
    items: result.data.items,
  };
}

export function buildUpdateOrderInput(
  values: OrderFormValues,
  expectedVersion: number,
  status?: UpdateOrderInput['status'],
): UpdateOrderInput {
  const input = buildCreateOrderInput(values);

  return {
    expectedVersion,
    customerId: input.customerId,
    currency: input.currency,
    items: input.items,
    ...(status ? { status } : {}),
  };
}