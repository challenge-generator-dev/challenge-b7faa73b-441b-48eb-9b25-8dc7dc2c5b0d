import { Order, UpdateOrderInput } from '../../domain/order';

export const ORDER_UPDATER = Symbol.for('ORDER_UPDATER');
export const ORDER_UPDATER_PORT = ORDER_UPDATER;

/**
 * Datos necesarios para ejecutar una actualización condicional sobre una orden.
 * La versión esperada viaja separada del cuerpo para que la capa de aplicación
 * pueda validar el contrato HTTP antes de delegar en el adaptador de persistencia.
 */
export interface OrderUpdateCommand {
  readonly orderId: string;
  readonly input: UpdateOrderInput;
  readonly expectedVersion: number;
}

/**
 * Puerto de salida para modificar una orden existente sin reemplazar el agregado
 * completo. El adaptador debe conservar los atributos que no forman parte del
 * cambio, incrementar la versión e impedir escrituras concurrentes.
 *
 * La operación recibe siempre la versión esperada por el consumidor. Si la
 * orden no existe o la versión almacenada difiere, la implementación debe
 * propagar el error de dominio correspondiente en lugar de crear un registro o
 * aplicar una escritura incondicional.
 */
export interface OrderUpdater {
  update(
    orderId: string,
    input: UpdateOrderInput,
    expectedVersion: number,
  ): Promise<Order>;
}

export interface OrderUpdaterPort extends OrderUpdater {}

export type OrderUpdaterToken = typeof ORDER_UPDATER_PORT;