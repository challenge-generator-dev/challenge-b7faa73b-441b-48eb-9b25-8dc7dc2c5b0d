import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

import {
  CreateOrderInput,
  DeleteOrderQuery,
  ListOrdersQuery,
  Order,
  OrderItem,
  OrderItemInput,
  OrderPage,
  OrderStatus,
  UpdateOrderInput,
} from '../../domain/order';

export const ORDER_CURRENCY_PATTERN = /^[A-Za-z]{3}$/;
export const ORDER_MUTABLE_STATUSES = ['CONFIRMED', 'CANCELLED'] as const;

export type MutableOrderStatus = Extract<OrderStatus, 'CONFIRMED' | 'CANCELLED'>;

/**
 * Contrato HTTP de un ítem de orden. La validación se ejecuta en el borde para
 * rechazar peticiones malformadas antes de invocar a la capa de aplicación.
 */
export class OrderItemRequestDto implements OrderItemInput {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsString()
  @IsNotEmpty()
  productName: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unitPrice: number;
}

/**
 * Contrato HTTP para crear una orden. El cuerpo nunca incluye identificador,
 * estado, versión ni marcas de tiempo: esos valores los asigna el servidor.
 */
export class CreateOrderRequestDto implements CreateOrderInput {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => OrderItemRequestDto)
  items: OrderItemRequestDto[];

  @IsString()
  @Matches(ORDER_CURRENCY_PATTERN, {
    message: 'currency must be a three-letter ISO 4217 code',
  })
  currency: string;
}

/**
 * Contrato HTTP de actualización parcial. expectedVersion es obligatorio para
 * que la escritura condicional detecte concurrencia; los demás campos opcionales
 * solo se envían cuando el cliente quiere cambiarlos.
 */
export class UpdateOrderRequestDto implements UpdateOrderInput {
  @IsInt()
  @Min(1)
  expectedVersion: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  customerId?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => OrderItemRequestDto)
  items?: OrderItemRequestDto[];

  @IsOptional()
  @IsString()
  @Matches(ORDER_CURRENCY_PATTERN, {
    message: 'currency must be a three-letter ISO 4217 code',
  })
  currency?: string;

  @IsOptional()
  @IsIn(ORDER_MUTABLE_STATUSES as unknown as string[])
  status?: MutableOrderStatus;
}

export class ListOrdersQueryDto implements ListOrdersQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  cursor?: string;
}

export class DeleteOrderQueryDto implements DeleteOrderQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  version?: number;
}

export class OrderIdParamDto {
  @IsString()
  @IsNotEmpty()
  orderId: string;
}

export type CreateOrderResponseBody = Order;
export type GetOrderResponseBody = Order;
export type UpdateOrderResponseBody = Order;
export type ListOrdersResponseBody = OrderPage;
export type DeleteOrderResponseBody = void;

export interface ApiErrorResponseBody {
  statusCode: number;
  code: string;
  message: string;
  details?: string[];
}

export interface HttpResponseMetadata {
  readonly statusCode: number;
  readonly location?: string;
}

export const ORDERS_HTTP_ROUTES = {
  collection: 'orders',
  item: 'orders/:orderId',
  readiness: 'health/ready',
} as const;

function toOrderItemInput(item: OrderItemRequestDto): OrderItemInput {
  const normalized: OrderItem = {
    productId: item.productId.trim(),
    productName: item.productName.trim(),
    quantity: item.quantity,
    unitPrice: Math.round((item.unitPrice + Number.EPSILON) * 100) / 100,
  };

  return normalized;
}

export function toCreateOrderInput(dto: CreateOrderRequestDto): CreateOrderInput {
  return {
    customerId: dto.customerId.trim(),
    items: dto.items.map((item) => toOrderItemInput(item)),
    currency: dto.currency.trim().toUpperCase(),
  };
}

export function toUpdateOrderInput(dto: UpdateOrderRequestDto): UpdateOrderInput {
  const input: UpdateOrderInput = {
    expectedVersion: dto.expectedVersion,
  };

  if (dto.customerId !== undefined) {
    input.customerId = dto.customerId.trim();
  }

  if (dto.items !== undefined) {
    input.items = dto.items.map((item) => toOrderItemInput(item));
  }

  if (dto.currency !== undefined) {
    input.currency = dto.currency.trim().toUpperCase();
  }

  if (dto.status !== undefined) {
    input.status = dto.status;
  }

  return input;
}

export function toListOrdersQuery(dto: ListOrdersQueryDto): ListOrdersQuery {
  const query: ListOrdersQuery = {};

  if (dto.limit !== undefined) {
    query.limit = dto.limit;
  }

  if (dto.cursor !== undefined) {
    query.cursor = dto.cursor;
  }

  return query;
}

export function toDeleteOrderQuery(dto: DeleteOrderQueryDto): DeleteOrderQuery {
  const query: DeleteOrderQuery = {};

  if (dto.version !== undefined) {
    query.version = dto.version;
  }

  return query;
}