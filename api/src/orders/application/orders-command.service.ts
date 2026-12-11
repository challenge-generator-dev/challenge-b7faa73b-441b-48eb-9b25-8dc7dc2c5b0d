import { randomUUID } from 'crypto';

import { Inject, Injectable, Optional } from '@nestjs/common';

import {
  ClockPort,
  OrderIdGeneratorPort,
} from './ports/identity-and-time.ports';
import { OrderCreatorPort } from './ports/order-creator.port';
import { OrderDeleterPort } from './ports/order-deleter.port';
import { OrderReaderPort } from './ports/order-reader.port';
import { OrderUpdaterPort } from './ports/order-updater.port';
import { OrdersTableReadinessPort } from './ports/orders-table-readiness.port';
import {
  CreateOrderInput,
  DeleteOrderQuery,
  Order,
  OrderItem,
  OrderItemInput,
  UpdateOrderInput,
  createOrder,
  updateOrder,
} from '../domain/order';
import {
  InvalidOrderError,
  OrderNotFoundError,
  OrdersTableNotReadyError,
} from '../domain/order-errors';

const ORDER_CREATOR_TOKEN = Symbol.for('ORDER_CREATOR');
const ORDER_READER_TOKEN = Symbol.for('ORDER_READER');
const ORDER_UPDATER_TOKEN = Symbol.for('ORDER_UPDATER');
const ORDER_DELETER_TOKEN = Symbol.for('ORDER_DELETER');
const ORDERS_TABLE_READINESS_TOKEN = Symbol.for('ORDERS_TABLE_READINESS');
const ORDER_ID_GENERATOR_TOKEN = Symbol.for('ORDER_ID_GENERATOR');
const CLOCK_TOKEN = Symbol.for('CLOCK');

const MAX_ORDER_ID_LENGTH = 128;

/** Alias de comando de creación: mismo contrato que la entrada del dominio. */
export type CreateOrderCommand = CreateOrderInput;

/** Alias de comando de actualización: mismo contrato que la entrada del dominio. */
export type UpdateOrderCommand = UpdateOrderInput;

/**
 * Orquesta los casos de uso que modifican el ciclo de vida de una orden.
 *
 * La capa de aplicación no conoce DynamoDB: valida la entrada, resuelve la
 * identidad y el reloj, comprueba la disponibilidad del almacenamiento y
 * delega la persistencia en los puertos de salida.
 */
@Injectable()
export class OrdersCommandService {
  constructor(
    @Inject(ORDER_CREATOR_TOKEN)
    private readonly orderCreator: OrderCreatorPort,
    @Inject(ORDER_READER_TOKEN)
    private readonly orderReader: OrderReaderPort,
    @Inject(ORDER_UPDATER_TOKEN)
    private readonly orderUpdater: OrderUpdaterPort,
    @Inject(ORDER_DELETER_TOKEN)
    private readonly orderDeleter: OrderDeleterPort,
    @Inject(ORDERS_TABLE_READINESS_TOKEN)
    private readonly tableReadiness: OrdersTableReadinessPort,
    @Optional()
    @Inject(ORDER_ID_GENERATOR_TOKEN)
    private readonly idGenerator?: OrderIdGeneratorPort,
    @Optional()
    @Inject(CLOCK_TOKEN)
    private readonly clock?: ClockPort,
  ) {}

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const command = this.requireCreateInput(input);

    await this.assertStorageIsReady();

    const order = createOrder(command, {
      orderId: this.nextOrderId(),
      now: this.currentDate(),
    });

    await this.orderCreator.create(order);

    return order;
  }

  async updateOrder(
    orderId: string,
    input: UpdateOrderInput,
  ): Promise<Order> {
    const normalizedOrderId = this.requireOrderId(orderId);
    const command = this.requireUpdateInput(input);

    await this.assertStorageIsReady();

    const current = await this.orderReader.findById(normalizedOrderId);

    if (!current) {
      throw new OrderNotFoundError(normalizedOrderId);
    }

    // El dominio valida transiciones y campos con la versión vigente; la
    // comparación contra la versión esperada la resuelve el adaptador para
    // conservar la semántica de conflicto de concurrencia.
    const validated = updateOrder(
      current,
      { ...command, expectedVersion: current.version },
      this.currentDate(),
    );

    return this.orderUpdater.update(
      normalizedOrderId,
      this.toPersistedChanges(command, validated),
      command.expectedVersion,
    );
  }

  async deleteOrder(
    orderId: string,
    query: DeleteOrderQuery = {},
  ): Promise<void> {
    const normalizedOrderId = this.requireOrderId(orderId);
    const expectedVersion = this.normalizeOptionalVersion(query?.version);

    await this.assertStorageIsReady();

    const current = await this.orderReader.findById(normalizedOrderId);

    if (!current) {
      throw new OrderNotFoundError(normalizedOrderId);
    }

    await this.orderDeleter.delete(normalizedOrderId, expectedVersion);
  }

  private requireCreateInput(input: CreateOrderInput): CreateOrderInput {
    if (!input || typeof input !== 'object') {
      throw new InvalidOrderError(
        'The order payload must be a JSON object.',
      );
    }

    return {
      customerId: input.customerId,
      items: input.items,
      currency: input.currency,
    };
  }

  private requireUpdateInput(input: UpdateOrderInput): UpdateOrderInput {
    if (!input || typeof input !== 'object') {
      throw new InvalidOrderError(
        'The order changes must be a JSON object.',
      );
    }

    return {
      expectedVersion: this.requireExpectedVersion(input.expectedVersion),
      customerId: input.customerId,
      items: input.items,
      currency: input.currency,
      status: input.status,
    };
  }

  private requireExpectedVersion(value: unknown): number {
    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      value < 1
    ) {
      throw new InvalidOrderError(
        'The expectedVersion must be a positive integer.',
      );
    }

    return value;
  }

  private normalizeOptionalVersion(value: unknown): number | undefined {
    if (value === undefined || value === null) {
      return undefined;
    }

    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      value < 1
    ) {
      throw new InvalidOrderError(
        'The version must be a positive integer when provided.',
      );
    }

    return value;
  }

  private requireOrderId(orderId: string): string {
    if (typeof orderId !== 'string') {
      throw new InvalidOrderError(
        'The orderId must be a non-empty string.',
      );
    }

    const normalized = orderId.trim();

    if (
      normalized.length === 0 ||
      normalized.length > MAX_ORDER_ID_LENGTH
    ) {
      throw new InvalidOrderError(
        `The orderId must contain between 1 and ${MAX_ORDER_ID_LENGTH} characters.`,
      );
    }

    return normalized;
  }

  private async assertStorageIsReady(): Promise<void> {
    const readiness = await this.tableReadiness.assertReady();

    if (readiness && readiness.ready === false) {
      throw new OrdersTableNotReadyError(
        readiness.tableName,
        readiness.status,
      );
    }
  }

  private nextOrderId(): string {
    const generated = this.idGenerator?.generate();

    if (typeof generated === 'string' && generated.trim().length > 0) {
      return generated.trim();
    }

    return randomUUID();
  }

  private currentDate(): Date {
    const now = this.clock?.now();

    if (now instanceof Date && !Number.isNaN(now.getTime())) {
      return new Date(now.getTime());
    }

    return new Date();
  }

  private toPersistedChanges(
    input: UpdateOrderInput,
    validated: Order,
  ): UpdateOrderInput {
    const changes: UpdateOrderInput = {
      expectedVersion: input.expectedVersion,
    };

    if (input.customerId !== undefined) {
      changes.customerId = validated.customerId;
    }

    if (input.items !== undefined) {
      changes.items = validated.items.map((item) =>
        this.toItemInput(item),
      );
    }

    if (input.currency !== undefined) {
      changes.currency = validated.currency;
    }

    if (input.status !== undefined) {
      changes.status = input.status;
    }

    return changes;
  }

  private toItemInput(item: OrderItem): OrderItemInput {
    return {
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    };
  }
}