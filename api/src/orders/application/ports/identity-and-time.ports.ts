/**
 * Puertos de identidad y tiempo de la aplicación de órdenes.
 *
 * Los casos de uso no dependen del generador de UUID ni del reloj del sistema
 * operativo: ambos son detalles de infraestructura. Estos contratos permiten
 * sustituirlos por dobles deterministas en pruebas sin tocar el dominio.
 */

export const ORDER_ID_GENERATOR = Symbol.for('orders.identity.OrderIdGenerator');
export const ORDER_ID_GENERATOR_PORT = ORDER_ID_GENERATOR;
export const ORDER_ID_GENERATOR_TOKEN = ORDER_ID_GENERATOR;

export const CLOCK = Symbol.for('orders.time.Clock');
export const CLOCK_PORT = CLOCK;
export const CLOCK_TOKEN = CLOCK;

/**
 * Puerto para generar el identificador público de una orden.
 * La implementación debe entregar un valor único, no vacío y estable como
 * texto; el dominio nunca inspecciona su formato interno.
 */
export interface OrderIdGeneratorPort {
  generate(): string;
}

/**
 * Puerto para obtener la hora del sistema.
 * La implementación debe devolver instancias Date válidas; los timestamps
 * ISO-8601 en UTC se derivan siempre de este contrato.
 */
export interface ClockPort {
  now(): Date;
  nowIso(): string;
}

export type IdentityPort = OrderIdGeneratorPort;
export type TimePort = ClockPort;
export type OrderIdGenerator = OrderIdGeneratorPort;
export type Clock = ClockPort;

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Verifica que un valor sea un UUID versión 4 en su forma canónica. */
export function isUuidV4(value: unknown): value is string {
  return typeof value === 'string' && UUID_V4_PATTERN.test(value);
}

/** Verifica que un valor sea una instancia Date con tiempo finito. */
export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/** Convierte una fecha válida al formato de persistencia ISO-8601 en UTC. */
export function toIsoTimestamp(value: Date): string {
  if (!isValidDate(value)) {
    throw new TypeError('The clock produced an invalid Date instance.');
  }

  return value.toISOString();
}