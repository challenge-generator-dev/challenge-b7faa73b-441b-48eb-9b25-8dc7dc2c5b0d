import { Order } from '../../domain/order';

export const ORDER_DELETER = Symbol.for('ORDER_DELETER');
export const ORDER_DELETER_PORT = ORDER_DELETER;

/**
 * Comando de eliminación condicional. Cuando expectedVersion está presente,
 * la escritura solo puede completarse si coincide con la versión almacenada.
 */
export interface OrderDeletionCommand {
  readonly orderId: string;
  readonly expectedVersion?: number;
}

/**
 * Puerto de salida para eliminar una orden del almacenamiento.
 *
 * La eliminación debe ser condicional: nunca basta con conocer el identificador
 * cuando el consumidor suministró una versión. El adaptador debe distinguir una
 * orden inexistente de un conflicto de concurrencia y traducir los fallos del
 * proveedor a errores de dominio estables, sin exponer detalles de DynamoDB.
 *
 * El tipo Order se referencia deliberadamente en este contrato para documentar
 * que la operación trabaja sobre el agregado del dominio, aunque una eliminación
 * exitosa no necesite devolver su representación.
 */
export interface OrderDeleter {
  delete(orderId: string, expectedVersion?: number): Promise<void>;
}

export interface OrderDeleterPort extends OrderDeleter {}

export type OrderDeleterToken = typeof ORDER_DELETER_PORT;

export type OrderDeletionTarget = Pick<Order, 'id' | 'version'>;