# Implementación de operaciones CRUD de ordenes en DynamoDB desde la interfaz

El sistema de gestión de ordenes requiere la implementación de operaciones CRUD (Crear, Leer, Actualizar, Eliminar) en DynamoDB desde la interfaz de usuario. La infraestructura debe ser versionada utilizando Terraform. El dominio es el de una plataforma de comercio electrónico donde los usuarios pueden crear, consultar, modificar y eliminar ordenes de compra.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Persistir ordenes en DynamoDB desde la interfaz |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 10 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y verificar que compila y arranca antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y compila ejecutando `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` en la raíz del repositorio.
- Confirma que el comando termina sin errores: el proyecto arranca y sus pruebas corren.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** El proyecto compila/arranca sin errores con `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q`.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial del entorno

**Objetivo:** Configurar el entorno de desarrollo para la implementación de las operaciones CRUD en DynamoDB.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Materializa la configuración verificable en p1 dentro del componente api; no basta con instalar dependencias o comprobar manualmente el entorno.
- Versiona la tabla en el componente infra como apoyo y valida esa restricción con c2; ni infra ni infra-local alojan piezas de práctica.
- React se ejercita en las piezas del chapter client de f2 a f5; f1 no debe crear una pieza de interfaz sin lógica.
- La fase se completa cuando los casos de aceptación de p1 demuestran configuración válida, configuración ausente, tabla inexistente y fallo del proveedor.

**Entregable:** Entorno comprobado mediante una sonda de tabla en api, con el cliente React disponible para las fases siguientes y la tabla DynamoDB versionada con Terraform.

<details>
<summary>Pistas de conocimiento</summary>

- Uso de Terraform para versionar la infraestructura.
- Configuración básica de un proyecto React.

</details>

### Fase 2: Implementación de la creación de ordenes

**Objetivo:** Implementar la funcionalidad para crear nuevas ordenes en DynamoDB.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Crear una nueva orden en DynamoDB desde la interfaz de usuario.
- Asegurar que los datos de la orden sean validados antes de ser persistidos.

**Entregable:** Funcionalidad para crear nuevas ordenes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Uso de React para capturar datos del usuario.
- Validación de datos en el frontend antes de la persistencia.

</details>

### Fase 3: Implementación de la lectura de ordenes

**Objetivo:** Implementar la funcionalidad para leer ordenes existentes en DynamoDB.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Consultar ordenes existentes en DynamoDB desde la interfaz de usuario.
- Mostrar los detalles de la orden en la interfaz.

**Entregable:** Funcionalidad para leer ordenes existentes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Uso de React para mostrar datos en la interfaz de usuario.
- Consulta de datos en DynamoDB.

</details>

### Fase 4: Implementación de la actualización de ordenes

**Objetivo:** Implementar la funcionalidad para actualizar ordenes existentes en DynamoDB.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Actualizar una orden existente en DynamoDB desde la interfaz de usuario.
- Asegurar que los datos actualizados sean validados antes de ser persistidos.

**Entregable:** Funcionalidad para actualizar ordenes existentes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Uso de React para capturar datos actualizados del usuario.
- Validación de datos actualizados en el frontend antes de la persistencia.

</details>

### Fase 5: Implementación de la eliminación de ordenes

**Objetivo:** Implementar la funcionalidad para eliminar ordenes existentes en DynamoDB.

**Tiempo estimado:** 1 hora

**Instrucciones:**

- Eliminar una orden existente en DynamoDB desde la interfaz de usuario.
- Asegurar que la eliminación sea confirmada por el usuario antes de proceder.

**Entregable:** Funcionalidad para eliminar ordenes existentes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Uso de React para manejar la confirmación del usuario antes de la eliminación.
- Eliminación de datos en DynamoDB.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué son las operaciones CRUD y cómo se aplican en este reto?
- **paraQueSirve**: ¿Para qué sirve versionar la infraestructura utilizando Terraform en este contexto?
- **comoSeUsa**: ¿Cómo se usan React y DynamoDB para implementar las operaciones CRUD?
- **erroresComunes**: ¿Cuáles son los errores comunes que pueden ocurrir durante la implementación de las operaciones CRUD?
- **queDecisionesImplica**: ¿Qué decisiones implica la implementación de las operaciones CRUD en este reto?

## Criterios de Evaluacion

- Configuración correcta del entorno de desarrollo con React y Terraform.
- Implementación funcional de la creación de ordenes en DynamoDB.
- Implementación funcional de la lectura de ordenes en DynamoDB.
- Implementación funcional de la actualización de ordenes en DynamoDB.
- Implementación funcional de la eliminación de ordenes en DynamoDB.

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

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

## Restricciones del pedido

| Restriccion | Donde se cumple | Estado |
|-------------|-----------------|--------|
| CRUD de ordenes en DynamoDB desde la interfaz | sin ubicar | Restriccion no verificada en sin ubicar |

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

## Verificacion

El proyecto esta listo para trabajar cuando este comando corre sin errores:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
