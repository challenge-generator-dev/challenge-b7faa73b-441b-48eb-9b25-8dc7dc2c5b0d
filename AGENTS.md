# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de operaciones CRUD de ordenes en DynamoDB desde la interfaz**.

| | |
|---|---|
| Tema | Persistir ordenes en DynamoDB desde la interfaz |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript / NestJS |
| Patron arquitectonico | Arquitectura hexagonal por capas: modelos y puertos de dominio, casos de uso de aplicación, adaptadores DynamoDB y capa HTTP con DTOs y filtro de errores. |
| Tiempo estimado | 10 horas |

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | DynamoDB |
| `client` | `client/` | chapter, support | client | React | React |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate` — componente `infra` (support).
3. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
4. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `GET /health/ready`
  - `POST /orders`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `PATCH /orders/{orderId}`
  - `DELETE /orders/{orderId}`
- `client` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `PATCH /orders/{orderId}`
  - `DELETE /orders/{orderId}`

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1189.0
- @aws-sdk/lib-dynamodb 3.1189.0
- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- @types/supertest 7.2.1
- class-transformer 0.5.1
- class-validator 0.15.1
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial del entorno**: Entorno comprobado mediante una sonda de tabla en api, con el cliente React disponible para las fases siguientes y la tabla DynamoDB versionada con Terraform.
- **Fase 2 — Implementación de la creación de ordenes**: Funcionalidad para crear nuevas ordenes en DynamoDB.
- **Fase 3 — Implementación de la lectura de ordenes**: Funcionalidad para leer ordenes existentes en DynamoDB.
- **Fase 4 — Implementación de la actualización de ordenes**: Funcionalidad para actualizar ordenes existentes en DynamoDB.
- **Fase 5 — Implementación de la eliminación de ordenes**: Funcionalidad para eliminar ordenes existentes en DynamoDB.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/orders/infrastructure/persistence/orders-table.gateway.ts` — La pieza p1 (validación de configuración y diagnóstico de dependencias, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/infrastructure/persistence/dynamo-order-creator.ts` — La pieza p2 (persistencia condicional y mapeo de errores, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/infrastructure/persistence/dynamo-order-reader.ts` — La pieza p4 (lectura paginada y mapeo de ítems, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/infrastructure/persistence/dynamo-order-updater.ts` — La pieza p6 (actualización condicional y control de concurrencia, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/infrastructure/persistence/dynamo-order-deleter.ts` — La pieza p8 (eliminación condicional y traducción de errores, fase f5) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/interfaces/http/health.controller.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/orders/interfaces/http/orders.controller.ts` — absorbida: fuga de la pieza p4
- [ ] `client/src/features/orders/hooks/use-create-order.ts` — La pieza p3 (estado de formularios y manejo de errores en React, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/hooks/use-orders.ts` — La pieza p5 (carga de datos y estado de selección en React, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/hooks/use-update-order.ts` — La pieza p7 (edición aislada y resolución de conflictos en React, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/hooks/use-delete-order.ts` — La pieza p9 (actualización optimista reversible en React, fase f5) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial del entorno | validación de configuración y diagnóstico de dependencias | `api/src/orders/infrastructure/persistence/orders-table.gateway.ts:OrdersTableGateway` | Con configuración completa y una tabla activa, la sonda informa que el entorno está listo sin exponer credenciales.; La ausencia de configuración, una tabla inexistente o un fallo de DynamoDB producen un diagnóstico distinguible y no marcan el entorno como listo.; La comprobación estática c2 encuentra la declaración Terraform versionada de la tabla de ordenes. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Implementación de la creación de ordenes | persistencia condicional y mapeo de errores | `api/src/orders/infrastructure/persistence/dynamo-order-creator.ts:DynamoOrderCreator` | Una orden válida enviada desde el hook de creación se persiste una sola vez y queda disponible con identificador, estado inicial y versión.; Una entrada inválida no produce escrituras y una colisión de identificador se traduce a un error de orden duplicada.; Un fallo de la API conserva el borrador de la interfaz y expone un error recuperable. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la creación de ordenes | estado de formularios y manejo de errores en React | `client/src/features/orders/hooks/use-create-order.ts:useCreateOrder` | Una orden válida enviada desde el hook de creación se persiste una sola vez y queda disponible con identificador, estado inicial y versión.; Una entrada inválida no produce escrituras y una colisión de identificador se traduce a un error de orden duplicada.; Un fallo de la API conserva el borrador de la interfaz y expone un error recuperable. | — | — |
| f3 — Implementación de la lectura de ordenes | lectura paginada y mapeo de ítems | `api/src/orders/infrastructure/persistence/dynamo-order-reader.ts:DynamoOrderReader` | La interfaz puede cargar un listado de ordenes y seleccionar una orden para consultar su detalle.; El adaptador conserva el token de paginación y distingue una orden inexistente de un fallo de lectura.; Una recarga fallida mantiene visibles los últimos datos válidos y presenta un error recuperable. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Implementación de la lectura de ordenes | carga de datos y estado de selección en React | `client/src/features/orders/hooks/use-orders.ts:useOrders` | La interfaz puede cargar un listado de ordenes y seleccionar una orden para consultar su detalle.; El adaptador conserva el token de paginación y distingue una orden inexistente de un fallo de lectura.; Una recarga fallida mantiene visibles los últimos datos válidos y presenta un error recuperable. | — | — |
| f4 — Implementación de la actualización de ordenes | actualización condicional y control de concurrencia | `api/src/orders/infrastructure/persistence/dynamo-order-updater.ts:DynamoOrderUpdater` | Una edición válida persiste únicamente campos permitidos, incrementa la versión y actualiza la interfaz con la orden confirmada.; Los campos inmutables se rechazan antes de escribir y una versión obsoleta produce un conflicto distinguible.; Un guardado fallido conserva el borrador y no modifica el listado previamente confirmado. | `api/src/acceptance/f4.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f4.test.ts` |
| f4 — Implementación de la actualización de ordenes | edición aislada y resolución de conflictos en React | `client/src/features/orders/hooks/use-update-order.ts:useUpdateOrder` | Una edición válida persiste únicamente campos permitidos, incrementa la versión y actualiza la interfaz con la orden confirmada.; Los campos inmutables se rechazan antes de escribir y una versión obsoleta produce un conflicto distinguible.; Un guardado fallido conserva el borrador y no modifica el listado previamente confirmado. | — | — |
| f5 — Implementación de la eliminación de ordenes | eliminación condicional y traducción de errores | `api/src/orders/infrastructure/persistence/dynamo-order-deleter.ts:DynamoOrderDeleter` | Una eliminación confirmada retira la orden de DynamoDB y del estado visible de la interfaz.; Una orden ausente o un fallo del cliente producen errores seguros sin exponer detalles del proveedor.; Si la API rechaza la eliminación, la interfaz restaura la orden retirada optimistamente y muestra el error. | `api/src/acceptance/f5.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f5.test.ts` |
| f5 — Implementación de la eliminación de ordenes | actualización optimista reversible en React | `client/src/features/orders/hooks/use-delete-order.ts:useDeleteOrder` | Una eliminación confirmada retira la orden de DynamoDB y del estado visible de la interfaz.; Una orden ausente o un fallo del cliente producen errores seguros sin exponer detalles del proveedor.; Si la API rechaza la eliminación, la interfaz restaura la orden retirada optimistamente y muestra el error. | — | — |

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Restricciones del pedido

| Restriccion | Donde se cumple | Estado |
|-------------|-----------------|--------|
| CRUD de ordenes en DynamoDB desde la interfaz | sin ubicar | Restriccion no verificada en sin ubicar |

## Lo que falta y tenes que completar

### 1. Referencias colgando (1)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/orders/infrastructure/persistence/dynamo-order-creator.ts` — `CreateOrderInput.trim`
      Se invoca `trim` sobre `CreateOrderInput`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (69)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/orders/domain/order.ts`
- `api/src/orders/infrastructure/config/orders-table.config.ts`
- `api/src/orders/domain/table-readiness.ts`
- `api/src/orders/domain/order-errors.ts`
- `api/src/orders/application/ports/order-creator.port.ts`
- `api/src/orders/application/ports/order-reader.port.ts`
- `api/src/orders/infrastructure/persistence/orders-table.gateway.ts`
- `api/src/orders/infrastructure/persistence/dynamo-order-creator.ts`
- `api/src/orders/infrastructure/persistence/dynamo-order-reader.ts`
- `api/src/orders/infrastructure/persistence/dynamo-order-updater.ts`
- `api/src/orders/infrastructure/persistence/dynamo-order-deleter.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/acceptance/f4.test.ts`
- `api/src/acceptance/f5.test.ts`
- `api/src/orders/application/ports/order-updater.port.ts`
- `api/src/orders/application/ports/order-deleter.port.ts`
- `api/src/orders/application/ports/orders-table-readiness.port.ts`
- `api/src/orders/infrastructure/persistence/dynamodb-client.provider.ts`
- `api/src/orders/interfaces/http/orders.requests.ts`
- `api/src/orders/interfaces/http/orders.controller.ts`
- `api/src/orders/interfaces/http/health.controller.ts`
- `api/src/orders/application/ports/identity-and-time.ports.ts`
- `api/src/orders/infrastructure/adapters/uuid-order-id-generator.ts`
- `api/src/orders/infrastructure/adapters/system-clock.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `api/src/orders/orders.module.ts`
- `api/src/orders/application/orders-command.service.ts`
- `api/src/orders/application/orders-query.service.ts`
- `client/src/main.tsx`
- `client/package.json`
- `client/tsconfig.json`
- `client/vite.config.ts`
- `client/index.html`
- `client/src/vite-env.d.ts`
- `client/src/app/runtime-config.ts`
- `client/src/features/orders/model/order.ts`
- `client/src/features/orders/model/order-validation.ts`
- `client/src/features/orders/ports/orders-api.ts`
- `client/src/services/orders/api-error.ts`
- `client/src/services/orders/http-orders-api.ts`
- `client/src/features/orders/hooks/use-create-order.ts`
- `client/src/features/orders/hooks/use-orders.ts`
- `client/src/features/orders/hooks/use-update-order.ts`
- `client/src/features/orders/hooks/use-delete-order.ts`
- `client/src/features/orders/components/OrderForm.tsx`
- `client/src/features/orders/components/OrderList.tsx`
- `client/src/features/orders/components/OrderDetail.tsx`
- `client/src/features/orders/components/ConfirmDeleteDialog.tsx`
- `client/src/app/App.tsx`
- `client/src/features/orders/OrdersPage.tsx`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/variables.tf`
- `infra/modules/orders-table/main.tf`
- `infra/modules/orders-table/variables.tf`
- `infra/modules/orders-table/iam.tf`
- `infra/modules/orders-table/outputs.tf`
- `infra/environments/dev/terraform.tfvars`
- `infra/README.md`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/orders` (presente)
- `api/src/orders/domain` (presente)
- `api/src/orders/application` (presente)
- `api/src/orders/application/ports` (presente)
- `api/src/orders/infrastructure` (presente)
- `api/src/orders/infrastructure/config` (presente)
- `api/src/orders/infrastructure/persistence` (presente)
- `api/src/orders/infrastructure/adapters` (presente)
- `api/src/orders/interfaces` (presente)
- `api/src/orders/interfaces/http` (presente)
- `client` (presente)
- `client/src` (presente)
- `client/src/app` (presente)
- `client/src/services` (presente)
- `client/src/services/orders` (presente)
- `client/src/features` (presente)
- `client/src/features/orders` (presente)
- `client/src/features/orders/model` (presente)
- `client/src/features/orders/ports` (presente)
- `client/src/features/orders/hooks` (presente)
- `client/src/features/orders/components` (presente)
- `infra` (presente)
- `infra/.` (ausente)
- `infra/modules` (presente)
- `infra/modules/orders-table` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal por capas: modelos y puertos de dominio, casos de uso de aplicación, adaptadores DynamoDB y capa HTTP con DTOs y filtro de errores.**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB desde la interfaz
- Mision: Gestionar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
