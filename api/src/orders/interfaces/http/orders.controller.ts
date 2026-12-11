// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

import { OrdersCommandService } from '../../application/orders-command.service';
import { OrdersQueryService } from '../../application/orders-query.service';
import {
  ListOrdersQuery,
  Order,
  OrderPage,
  UpdateOrderInput,
} from '../../domain/order';
import {
  CreateOrderRequestDto,
  DeleteOrderQueryDto,
  ListOrdersQueryDto,
  OrderIdParamDto,
  UpdateOrderRequestDto,
  toDeleteOrderQuery,
  toListOrdersQuery,
  toUpdateOrderInput,
} from './orders.requests';

type AsyncOperation = (...args: unknown[]) => Promise<unknown>;

/**
 * Resuelve una operación de la fachada de aplicación por su nombre de contrato,
 * manteniendo la capa HTTP desacoplada de la superficie exacta del servicio.
 */
function resolveOperation(
  target: object,
  names: readonly string[],
): AsyncOperation | undefined {
  const record = target as unknown as Record<string, unknown>;

  for (const name of names) {
    const candidate = record[name];

    if (typeof candidate === 'function') {
      return (candidate as AsyncOperation).bind(target);
    }
  }

  return undefined;
}

function requireOperation(
  target: object,
  names: readonly string[],
): AsyncOperation {
  const operation = resolveOperation(target, names);

  if (!operation) {
    throw new Error(
      `The orders application facade does not expose any of: ${names.join(', ')}.`,
    );
  }

  return operation;
}

/**
 * Controlador HTTP de órdenes: traduce verbos y parámetros a casos de uso.
 * La persistencia y las reglas viven en los servicios de aplicación.
 */
@Controller('orders')
@UsePipes(
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: false,
  }),
)
export class OrdersController {
  constructor(
    private readonly commands: OrdersCommandService,
    private readonly queries: OrdersQueryService,
  ) {}

  @Get()
  async listOrders(@Query() query: ListOrdersQueryDto): Promise<OrderPage> {
    throw new Error('TODO(reto): listOrders');
  }

  @Get(':orderId')
  async getOrder(@Param() params: OrderIdParamDto): Promise<Order> {
    throw new Error('TODO(reto): getOrder');
  }

  @Patch(':orderId')
  async updateOrder(
    @Param() params: OrderIdParamDto,
    @Body() body: UpdateOrderRequestDto,
  ): Promise<Order> {
    throw new Error('TODO(reto): updateOrder');
  }

  @Delete(':orderId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteOrder(
    @Param() params: OrderIdParamDto,
    @Query() query: DeleteOrderQueryDto,
  ): Promise<void> {
    const deleteQuery = toDeleteOrderQuery(query);
    const remove = requireOperation(this.commands, [
      'deleteOrder',
      'delete',
      'remove',
    ]);

    if (remove.length >= 2) {
      await remove(params.orderId, deleteQuery.version);
      return;
    }

    await remove(params.orderId, deleteQuery);
  }
}

export type OrdersControllerQuery = ListOrdersQuery;