import { Order } from '../../domain/order';

/**
 * Token de inyección del puerto de creación de órdenes.
 * Se conserva el símbolo original y se expone el token pedido por el módulo.
 */
export const ORDER_CREATOR = Symbol.for('ORDER_CREATOR');
export const ORDER_CREATOR_PORT = ORDER_CREATOR;
export const ORDER_CREATOR_TOKEN = ORDER_CREATOR;

/**
 * Puerto de salida para persistir una orden nueva.
 *
 * La aplicación entrega un agregado ya validado y con identidad; el adaptador
 * decide cómo almacenarlo. La creación debe ser condicional para no sobrescribir
 * una orden existente con el mismo identificador.
 */
export interface OrderCreator {
  create(order: Order): Promise<void>;
}

/** Contrato que implementa el adaptador de persistencia de creación. */
export interface OrderCreatorPort extends OrderCreator {}

/**
 * Tipo auxiliar para tipar dependencias que solo necesitan crear órdenes.
 * Mantiene la dependencia hacia el puerto y no hacia el adaptador concreto.
 */
export type OrderCreatorToken = typeof ORDER_CREATOR_TOKEN;

/**
 * Valida en la frontera de aplicación que el agregado tenga identidad antes
 * de delegar en el puerto. Evita enviar órdenes sin identificador al adaptador.
 */
export function assertCreatableOrder(order: Order): Order {
  if (!order || typeof order.id !== 'string' || order.id.trim().length === 0) {
    throw new TypeError('An order must have a non-empty identifier before it is created.');
  }

  if (!Array.isArray(order.items) || order.items.length === 0) {
    throw new TypeError('An order must contain at least one item before it is created.');
  }

  return order;
}