import { Order } from '../../domain/order';

/**
 * Token de inyección del puerto de lectura de órdenes.
 * Se conserva el símbolo original y se expone el token pedido por el módulo.
 */
export const ORDER_READER = Symbol.for('ORDER_READER');
export const ORDER_READER_PORT = ORDER_READER;
export const ORDER_READER_TOKEN = ORDER_READER;

/**
 * Puerto de salida para consultar una orden por su identificador público.
 *
 * Devuelve null cuando no existe ningún registro; la capa de aplicación es la
 * responsable de traducir ese resultado a un error de dominio estable.
 */
export interface OrderReader {
  findById(orderId: string): Promise<Order | null>;
}

/** Contrato que implementa el adaptador de lectura por identificador. */
export interface OrderReaderPort extends OrderReader {}

/**
 * Tipo auxiliar para tipar dependencias que solo necesitan leer órdenes.
 */
export type OrderReaderToken = typeof ORDER_READER_TOKEN;

/**
 * Normaliza el identificador público antes de consultar el puerto.
 * Un identificador vacío nunca debe llegar al adaptador de persistencia.
 */
export function normalizeOrderReadKey(orderId: string): string {
  if (typeof orderId !== 'string' || orderId.trim().length === 0) {
    throw new TypeError('The order identifier must be a non-empty string.');
  }

  return orderId.trim();
}