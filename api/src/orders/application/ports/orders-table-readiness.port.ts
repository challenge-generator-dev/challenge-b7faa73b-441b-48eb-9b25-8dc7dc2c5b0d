import { TableReadiness } from '../../domain/table-readiness';

export const ORDERS_TABLE_READINESS = Symbol.for('ORDERS_TABLE_READINESS');
export const ORDERS_TABLE_READINESS_PORT = ORDERS_TABLE_READINESS;
export const TABLE_READINESS = ORDERS_TABLE_READINESS;
export const TABLE_READINESS_PORT = ORDERS_TABLE_READINESS;

/**
 * Contrato de consulta para conocer si la tabla de órdenes puede atender
 * operaciones. La consulta no debe modificar infraestructura ni crear recursos.
 */
export interface OrdersTableReadiness {
  check(): Promise<TableReadiness>;
}

/**
 * Puerto de salida compartido por los casos de uso y el endpoint de salud.
 *
 * check y checkReadiness devuelven un diagnóstico seguro incluso cuando el
 * proveedor no está disponible. assertReady aplica la misma comprobación, pero
 * permite al adaptador rechazar el flujo cuando la tabla no puede utilizarse.
 * Ninguna de estas operaciones debe filtrar credenciales, endpoints internos ni
 * excepciones sin traducir hacia la capa HTTP.
 */
export interface OrdersTableReadinessPort extends OrdersTableReadiness {
  checkReadiness(): Promise<TableReadiness>;
  assertReady(): Promise<TableReadiness>;
}

export type OrdersTableReadinessToken = typeof ORDERS_TABLE_READINESS_PORT;