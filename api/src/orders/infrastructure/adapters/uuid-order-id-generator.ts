import { randomUUID } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import {
  OrderIdGeneratorPort,
  isUuidV4,
} from '../../application/ports/identity-and-time.ports';

/**
 * Error de infraestructura cuando el runtime entrega una identidad corrupta.
 * Se lanza antes de persistir para no almacenar órdenes con claves inválidas.
 */
export class InvalidGeneratedOrderIdError extends Error {
  readonly code = 'INVALID_GENERATED_ORDER_ID';

  constructor(value: unknown) {
    super(`The generated order id is not a valid UUID v4: ${String(value)}`);
    this.name = 'InvalidGeneratedOrderIdError';
  }
}

/**
 * Adaptador de infraestructura que genera identificadores UUID v4.
 *
 * Usa el generador criptográfico del runtime de Node y valida el formato antes
 * de entregar el valor a la aplicación; además ofrece alias de conveniencia
 * para que los consumidores expresen la intención de creación u obtención.
 */
@Injectable()
export class UuidOrderIdGenerator implements OrderIdGeneratorPort {
  generate(): string {
    const value = this.createUuid();

    if (!isUuidV4(value)) {
      throw new InvalidGeneratedOrderIdError(value);
    }

    return value;
  }

  generateId(): string {
    return this.generate();
  }

  next(): string {
    return this.generate();
  }

  nextId(): string {
    return this.generate();
  }

  nextOrderId(): string {
    return this.generate();
  }

  createId(): string {
    return this.generate();
  }

  generateOrderId(): string {
    return this.generate();
  }

  /** Punto de extensión para dobles de prueba sin estado global. */
  protected createUuid(): string {
    return randomUUID();
  }
}