import { Module } from '@nestjs/common';

import { OrdersModule } from './orders/orders.module';

/**
 * Módulo raíz de la API.
 *
 * La composición funcional se mantiene en OrdersModule para que el dominio de
 * órdenes, sus adaptadores de persistencia y sus controladores HTTP puedan
 * probarse de forma aislada. Este módulo solo declara la frontera de arranque
 * de la aplicación y deja disponibles los endpoints /orders y /health/ready.
 */
@Module({
  imports: [OrdersModule],
})
export class AppModule {}