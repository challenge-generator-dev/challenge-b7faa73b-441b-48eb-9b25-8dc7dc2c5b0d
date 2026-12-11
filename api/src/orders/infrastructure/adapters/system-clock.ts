import { Injectable } from '@nestjs/common';

import {
  ClockPort,
  isValidDate,
  toIsoTimestamp,
} from '../../application/ports/identity-and-time.ports';

/**
 * Error de infraestructura cuando la fuente de tiempo entrega una fecha inválida.
 * Evita que una orden se persista con marcas de tiempo corruptas.
 */
export class InvalidSystemDateError extends Error {
  readonly code = 'INVALID_SYSTEM_DATE';

  constructor(value: unknown) {
    super(`The system clock produced an invalid date: ${String(value)}`);
    this.name = 'InvalidSystemDateError';
  }
}

/**
 * Adaptador de infraestructura que expone el reloj del sistema.
 *
 * Centraliza la lectura de la hora para que los casos de uso reciban siempre
 * instancias Date válidas y timestamps ISO-8601 en UTC, sin dispersar new Date()
 * por la capa de aplicación ni compartir referencias mutables.
 */
@Injectable()
export class SystemClock implements ClockPort {
  now(): Date {
    const value = this.readSystemTime();

    if (!isValidDate(value)) {
      throw new InvalidSystemDateError(value);
    }

    return new Date(value.getTime());
  }

  nowIso(): string {
    return toIsoTimestamp(this.now());
  }

  nowEpochMillis(): number {
    return this.now().getTime();
  }

  currentTimestamp(): string {
    return this.nowIso();
  }

  toISOString(): string {
    return this.nowIso();
  }

  /** Punto de extensión para congelar el tiempo en pruebas. */
  protected readSystemTime(): Date {
    return new Date();
  }
}