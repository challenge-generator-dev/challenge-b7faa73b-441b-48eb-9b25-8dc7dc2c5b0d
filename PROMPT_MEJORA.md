# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/orders/infrastructure/persistence/orders-table.gateway.ts` — La pieza p1 (validación de configuración y diagnóstico de dependencias, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/infrastructure/persistence/dynamo-order-creator.ts` — La pieza p2 (persistencia condicional y mapeo de errores, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/infrastructure/persistence/dynamo-order-reader.ts` — La pieza p4 (lectura paginada y mapeo de ítems, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/infrastructure/persistence/dynamo-order-updater.ts` — La pieza p6 (actualización condicional y control de concurrencia, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/infrastructure/persistence/dynamo-order-deleter.ts` — La pieza p8 (eliminación condicional y traducción de errores, fase f5) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/interfaces/http/health.controller.ts` — absorbida: fuga de la pieza p1
- `api/src/orders/interfaces/http/orders.controller.ts` — absorbida: fuga de la pieza p4
- `client/src/features/orders/hooks/use-create-order.ts` — La pieza p3 (estado de formularios y manejo de errores en React, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/hooks/use-orders.ts` — La pieza p5 (carga de datos y estado de selección en React, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/hooks/use-update-order.ts` — La pieza p7 (edición aislada y resolución de conflictos en React, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/hooks/use-delete-order.ts` — La pieza p9 (actualización optimista reversible en React, fase f5) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/orders/infrastructure/persistence/dynamo-order-creator.ts` — `CreateOrderInput.trim`: Se invoca `trim` sobre `CreateOrderInput`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB desde la interfaz

### Misión / candidato
Gestionar ordenes

### Reto
- Tema: Persistir ordenes en DynamoDB desde la interfaz
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de operaciones CRUD de ordenes en DynamoDB desde la interfaz
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial del entorno — objetivo: Configurar el entorno de desarrollo para la implementación de las operaciones CRUD en DynamoDB. — entregable (NO resolver): Entorno comprobado mediante una sonda de tabla en api, con el cliente React disponible para las fases siguientes y la tabla DynamoDB versionada con Terraform.
- Fase 2: Implementación de la creación de ordenes — objetivo: Implementar la funcionalidad para crear nuevas ordenes en DynamoDB. — entregable (NO resolver): Funcionalidad para crear nuevas ordenes en DynamoDB.
- Fase 3: Implementación de la lectura de ordenes — objetivo: Implementar la funcionalidad para leer ordenes existentes en DynamoDB. — entregable (NO resolver): Funcionalidad para leer ordenes existentes en DynamoDB.
- Fase 4: Implementación de la actualización de ordenes — objetivo: Implementar la funcionalidad para actualizar ordenes existentes en DynamoDB. — entregable (NO resolver): Funcionalidad para actualizar ordenes existentes en DynamoDB.
- Fase 5: Implementación de la eliminación de ordenes — objetivo: Implementar la funcionalidad para eliminar ordenes existentes en DynamoDB. — entregable (NO resolver): Funcionalidad para eliminar ordenes existentes en DynamoDB.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1189.0",
    "@aws-sdk/lib-dynamodb": "3.1189.0",
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "@types/supertest": "7.2.1",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/orders/domain/order.ts ===
import {
  InvalidOrderError,
  OrderVersionConflictError,
} from './order-errors';

export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderItemInput {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  currency: string;
  totalAmount: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  customerId: string;
  items: OrderItemInput[];
  currency: string;
}

export interface UpdateOrderInput {
  expectedVersion: number;
  customerId?: string;
  items?: OrderItemInput[];
  currency?: string;
  status?: 'CONFIRMED' | 'CANCELLED';
}

export interface ListOrdersQuery {
  limit?: number;
  cursor?: string;
}

export interface DeleteOrderQuery {
  version?: number;
}

export interface OrderPage {
  items: Order[];
  nextCursor?: string;
}

export interface OrderCreationContext {
  orderId: string;
  now: Date;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateTotalAmount(items: readonly OrderItem[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );

  return roundMoney(total);
}

function normalizeCurrency(currency: string): string {
  const normalized = currency?.trim().toUpperCase() ?? '';

  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidOrderError('Currency must be a three-letter ISO code.', [
      `Received currency: "${currency}".`,
    ]);
  }

  return normalized;
}

function normalizeItems(items: readonly OrderItemInput[]): OrderItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new InvalidOrderError('An order must contain at least one item.');
  }

  return items.map((item, index) => {
    const productId = item?.productId?.trim() ?? '';
    const productName = item?.productName?.trim() ?? '';
    const quantity = item?.quantity;
    const unitPrice = item?.unitPrice;

    if (productId.length === 0 || productName.length === 0) {
      throw new InvalidOrderError('Every item requires productId and productName.', [
        `Invalid item at position ${index}.`,
      ]);
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new InvalidOrderError('Item quantity must be a positive integer.', [
        `Invalid quantity for product ${productId}.`,
      ]);
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new InvalidOrderError('Item unitPrice must be a non-negative number.', [
        `Invalid unitPrice for product ${productId}.`,
      ]);
    }

    return {
      productId,
      productName,
      quantity,
      unitPrice: roundMoney(unitPrice),
    };
  });
}

function normalizeCustomerId(customerId: string): string {
  const normalized = customerId?.trim() ?? '';

  if (normalized.length === 0) {
    throw new InvalidOrderError('customerId is required.');
  }

  return normalized;
}

export function canTransitionOrderStatus(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  if (currentStatus === nextStatus) {
    return true;
  }

  if (currentStatus === 'PENDING') {
    return nextStatus === 'CONFIRMED' || nextStatus === 'CANCELLED';
  }

  if (currentStatus === 'CONFIRMED') {
    return nextStatus === 'CANCELLED';
  }

  return false;
}

export function createOrder(
  input: CreateOrderInput,
  context: OrderCreationContext,
): Order {
  const items = normalizeItems(input?.items ?? []);
  const timestamp = context.now.toISOString();

  return {
    id: context.orderId,
    customerId: normalizeCustomerId(input?.customerId),
    items,
    status: 'PENDING',
    currency: normalizeCurrency(input?.currency),
    totalAmount: calculateTotalAmount(items),
    version: 1,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function updateOrder(
  current: Order,
  input: UpdateOrderInput,
  now: Date,
): Order {
  if (!Number.isInteger(input?.expectedVersion) || input.expectedVersion < 1) {
    throw new InvalidOrderError('expectedVersion must be a positive integer.');
  }

  if (current.version !== input.expectedVersion) {
    throw new OrderVersionConflictError(
      current.id,
      input.expectedVersion,
      current.version,
    );
  }

  if (current.status === 'CANCELLED') {
    throw new InvalidOrderError('A cancelled order cannot be updated.');
  }

  const nextStatus = input.status ?? current.status;

  if (!canTransitionOrderStatus(current.status, nextStatus)) {
    throw new InvalidOrderError(
      `Order status cannot transition from ${current.status} to ${nextStatus}.`,
    );
  }

  const items =
    input.items === undefined ? current.items : normalizeItems(input.items);

  return {
    ...current,
    customerId:
      input.customerId === undefined
        ? current.customerId
        : normalizeCustomerId(input.customerId),
    items,
    status: nextStatus,
    currency:
      input.currency === undefined
        ? current.currency
        : normalizeCurrency(input.currency),
    totalAmount: calculateTotalAmount(items),
    version: current.version + 1,
    updatedAt: now.toISOString(),
  };
}

export function cancelOrder(
  current: Order,
  expectedVersion: number,
  now: Date,
): Order {
  return updateOrder(current, { expectedVersion, status: 'CANCELLED' }, now);
}

// === ARCHIVO: api/src/orders/infrastructure/config/orders-table.config.ts ===
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';
export const DEFAULT_ENTITY_TYPE_INDEX_NAME = 'entityType-createdAt-index';
export const DEFAULT_ORDER_ENTITY_TYPE = 'ORDER';

export const ORDERS_TABLE_CONFIG = Symbol.for('ORDERS_TABLE_CONFIG');

export interface OrdersTableConfig {
  readonly region: string;
  readonly tableName: string;
  readonly endpoint?: string;
  readonly entityTypeIndexName: string;
  readonly orderEntityType: string;
}

export class OrdersTableConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrdersTableConfigurationError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function readRequiredValue(
  environment: NodeJS.ProcessEnv,
  names: readonly string[],
  description: string,
): string {
  for (const name of names) {
    const value = environment[name]?.trim();

    if (value) {
      return value;
    }
  }

  throw new OrdersTableConfigurationError(
    `Missing ${description}. Define one of: ${names.join(', ')}.`,
  );
}

function readOptionalValue(
  environment: NodeJS.ProcessEnv,
  names: readonly string[],
): string | undefined {
  for (const name of names) {
    const value = environment[name]?.trim();

    if (value) {
      return value;
    }
  }

  return undefined;
}

function validateTableName(tableName: string): string {
  if (!/^[a-zA-Z0-9_.-]{3,255}$/.test(tableName)) {
    throw new OrdersTableConfigurationError(
      `Invalid DynamoDB table name "${tableName}".`,
    );
  }

  return tableName;
}

function validateEndpoint(endpoint: string | undefined): string | undefined {
  if (endpoint === undefined) {
    return undefined;
  }

  let parsed: URL;

  try {
    parsed = new URL(endpoint);
  } catch {
    throw new OrdersTableConfigurationError(
      `Invalid DynamoDB endpoint "${endpoint}".`,
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new OrdersTableConfigurationError(
      'DynamoDB endpoint must use HTTP or HTTPS.',
    );
  }

  return endpoint;
}

export function loadOrdersTableConfig(
  environment: NodeJS.ProcessEnv = process.env,
): OrdersTableConfig {
  const region = readRequiredValue(
    environment,
    ['AWS_REGION', 'AWS_DEFAULT_REGION'],
    'AWS region for the orders table',
  );
  const tableName = validateTableName(
    readOptionalValue(environment, [
      'ORDERS_TABLE_NAME',
      'DYNAMODB_ORDERS_TABLE_NAME',
    ]) ?? DEFAULT_ORDERS_TABLE_NAME,
  );
  const endpoint = validateEndpoint(
    readOptionalValue(environment, [
      'DYNAMODB_ENDPOINT',
      'AWS_ENDPOINT_URL_DYNAMODB',
    ]),
  );
  const entityTypeIndexName =
    readOptionalValue(environment, ['ORDERS_ENTITY_TYPE_INDEX_NAME']) ??
    DEFAULT_ENTITY_TYPE_INDEX_NAME;
  const orderEntityType =
    readOptionalValue(environment, ['ORDERS_ENTITY_TYPE']) ??
    DEFAULT_ORDER_ENTITY_TYPE;

  return {
    region,
    tableName,
    endpoint,
    entityTypeIndexName,
    orderEntityType,
  };
}

export function ordersTableConfigProvider(): {
  provide: symbol;
  useFactory: () => OrdersTableConfig;
} {
  return {
    provide: ORDERS_TABLE_CONFIG,
    useFactory: () => loadOrdersTableConfig(),
  };
}

// === ARCHIVO: api/src/orders/domain/table-readiness.ts ===
export const ORDERS_TABLE_ACTIVE_STATUS = 'ACTIVE';
export const ORDERS_TABLE_UNKNOWN_STATUS = 'UNKNOWN';

export interface TableReadiness {
  ready: boolean;
  tableName: string;
  status: string;
  message: string;
}

export function normalizeTableStatus(status: string | undefined): string {
  const normalized = status?.trim().toUpperCase() ?? '';

  return normalized.length === 0 ? ORDERS_TABLE_UNKNOWN_STATUS : normalized;
}

export function isOrdersTableReady(
  readiness: Pick<TableReadiness, 'ready' | 'status'>,
): boolean {
  return (
    readiness.ready &&
    normalizeTableStatus(readiness.status) === ORDERS_TABLE_ACTIVE_STATUS
  );
}

export function createTableReadiness(
  tableName: string,
  status: string | undefined,
): TableReadiness {
  const normalizedTableName = tableName?.trim() || 'unknown';
  const normalizedStatus = normalizeTableStatus(status);
  const ready = normalizedStatus === ORDERS_TABLE_ACTIVE_STATUS;

  return {
    ready,
    tableName: normalizedTableName,
    status: normalizedStatus,
    message: ready
      ? `Orders table ${normalizedTableName} is active and ready.`
      : `Orders table ${normalizedTableName} is not ready (status: ${normalizedStatus}).`,
  };
}

export function createUnknownTableReadiness(
  tableName: string,
  message: string,
): TableReadiness {
  return {
    ready: false,
    tableName: tableName?.trim() || 'unknown',
    status: ORDERS_TABLE_UNKNOWN_STATUS,
    message,
  };
}

// === ARCHIVO: api/src/orders/domain/order-errors.ts ===
export type OrderErrorCode =
  | 'INVALID_ORDER'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_VERSION_CONFLICT'
  | 'ORDERS_TABLE_NOT_READY'
  | 'INVALID_ORDER_CURSOR'
  | 'ORDER_PERSISTENCE_ERROR';

export interface ApiError {
  statusCode: number;
  code: string;
  message: string;
  details?: string[];
}

export abstract class OrdersError extends Error {
  abstract readonly code: OrderErrorCode;
  abstract readonly statusCode: number;
  readonly details?: string[];

  protected constructor(message: string, details?: string[]) {
    super(message);
    this.name = new.target.name;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toApiError(): ApiError {
    return {
      statusCode: this.statusCode,
      code: this.code,
      message: this.message,
      ...(this.details && this.details.length > 0
        ? { details: [...this.details] }
        : {}),
    };
  }
}

export class InvalidOrderError extends OrdersError {
  readonly code = 'INVALID_ORDER';
  readonly statusCode = 400;

  constructor(message: string, details?: string[]) {
    super(message, details);
  }
}

export class OrderNotFoundError extends OrdersError {
  readonly code = 'ORDER_NOT_FOUND';
  readonly statusCode = 404;
  readonly orderId: string;

  constructor(orderId: string) {
    super(`Order ${orderId} was not found.`);
    this.orderId = orderId;
  }
}

export class OrderVersionConflictError extends OrdersError {
  readonly code = 'ORDER_VERSION_CONFLICT';
  readonly statusCode = 409;
  readonly orderId: string;
  readonly expectedVersion: number;
  readonly currentVersion: number;

  constructor(
    orderId: string,
    expectedVersion: number,
    currentVersion: number,
  ) {
    super(
      `Order ${orderId} was modified by another request. Expected version ${expectedVersion}, current version ${currentVersion}.`,
      [
        `Expected version: ${expectedVersion}.`,
        `Current version: ${currentVersion}.`,
      ],
    );
    this.orderId = orderId;
    this.expectedVersion = expectedVersion;
    this.currentVersion = currentVersion;
  }
}

export class OrdersTableNotReadyError extends OrdersError {
  readonly code = 'ORDERS_TABLE_NOT_READY';
  readonly statusCode = 503;
  readonly tableName: string;
  readonly tableStatus: string;

  constructor(tableName: string, tableStatus: string) {
    super(
      `Orders table ${tableName} is not ready (status: ${tableStatus}).`,
    );
    this.tableName = tableName;
    this.tableStatus = tableStatus;
  }
}

export class InvalidOrderCursorError extends OrdersError {
  readonly code = 'INVALID_ORDER_CURSOR';
  readonly statusCode = 400;

  constructor(message = 'The pagination cursor is invalid or has expired.') {
    super(message);
  }
}

export class OrderPersistenceError extends OrdersError {
  readonly code = 'ORDER_PERSISTENCE_ERROR';
  readonly statusCode = 500;

  constructor(
    message = 'The order could not be persisted due to a storage error.',
  ) {
    super(message);
  }
}

export function isOrdersError(error: unknown): error is OrdersError {
  return error instanceof OrdersError;
}

export function toApiError(
  error: unknown,
  fallbackMessage = 'An unexpected error occurred while processing the order.',
): ApiError {
  if (isOrdersError(error)) {
    return error.toApiError();
  }

  return {
    statusCode: 500,
    code: 'INTERNAL_ERROR',
    message: fallbackMessage,
  };
}

// === ARCHIVO: api/src/orders/application/ports/order-creator.port.ts ===
import { Order } from '../../domain/order';

/**
 * Token de inyección del puerto de creación de órdenes.
 * Se conserva el símbolo original y se expone el token pedido por el módulo.
 */
export const ORDER_CREATOR = Symbol.for('ORDER_CREATOR');
export const ORDER_CREATOR_PORT = ORDER_CREATOR;
export const ORDER_CREATOR_TOKEN = ORDER_CREATOR;

/**
 * Puerto de salida para persistir una orden nueva.
 *
 * La aplicación entrega un agregado ya validado y con identidad; el adaptador
 * decide cómo almacenarlo. La creación debe ser condicional para no sobrescribir
 * una orden existente con el mismo identificador.
 */
export interface OrderCreator {
  create(order: Order): Promise<void>;
}

/** Contrato que implementa el adaptador de persistencia de creación. */
export interface OrderCreatorPort extends OrderCreator {}

/**
 * Tipo auxiliar para tipar dependencias que solo necesitan crear órdenes.
 * Mantiene la dependencia hacia el puerto y no hacia el adaptador concreto.
 */
export type OrderCreatorToken = typeof ORDER_CREATOR_TOKEN;

/**
 * Valida en la frontera de aplicación que el agregado tenga identidad antes
 * de delegar en el puerto. Evita enviar órdenes sin identificador al adaptador.
 */
export function assertCreatableOrder(order: Order): Order {
  if (!order || typeof order.id !== 'string' || order.id.trim().length === 0) {
    throw new TypeError('An order must have a non-empty identifier before it is created.');
  }

  if (!Array.isArray(order.items) || order.items.length === 0) {
    throw new TypeError('An order must contain at least one item before it is created.');
  }

  return order;
}

// === ARCHIVO: api/src/orders/application/ports/order-reader.port.ts ===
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

// === ARCHIVO: api/src/orders/infrastructure/persistence/orders-table.gateway.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrdersTableReadinessPort } from '../../application/ports/orders-table-readiness.port';
import { TableReadiness } from '../../domain/table-readiness';
import { OrdersTableConfig } from '../config/orders-table.config';

export interface DynamoDbClient {
  send(command: any): Promise<any>;
}

/**
 * Adaptador de infraestructura que verifica si la tabla de ordenes existe y
 * se encuentra en un estado utilizable antes de exponer operaciones de negocio.
 */
export class OrdersTableGateway {
  private lastDiagnostic?: string;

  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
  ) {}

  async check(): Promise<TableReadiness> {
    throw new Error('TODO(reto): check');
  }

  async checkReadiness(): Promise<TableReadiness> {
    throw new Error('TODO(reto): checkReadiness');
  }

  async assertReady(): Promise<TableReadiness> {
    throw new Error('TODO(reto): assertReady');
  }

  getLastDiagnostic(): string | undefined {
    return this.lastDiagnostic;
  }

  private failure(
    tableName: string,
    status: string,
    message: string,
  ): TableReadiness {
    throw new Error('TODO(reto): failure');
  }
}

/**
 * Adaptador que expone el gateway de la tabla a través del puerto de
 * disponibilidad definido por la capa de aplicación.
 */
export class OrdersTableReadinessAdapter implements OrdersTableReadinessPort {
  constructor(private readonly gateway: OrdersTableGateway) {}

  check(): Promise<TableReadiness> {
    return this.gateway.check();
  }

  checkReadiness(): Promise<TableReadiness> {
    return this.gateway.checkReadiness();
  }

  assertReady(): Promise<TableReadiness> {
    return this.gateway.assertReady();
  }
}

function getErrorName(error: unknown): string {
  if (error instanceof Error) {
    return error.name;
  }

  if (typeof error === 'object' && error !== null && 'name' in error) {
    return String((error as { name: unknown }).name);
  }

  return 'UnknownError';
}

// === ARCHIVO: api/src/orders/infrastructure/persistence/dynamo-order-creator.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { PutCommand } from '@aws-sdk/lib-dynamodb';

import { OrderCreatorPort } from '../../application/ports/order-creator.port';
import {
  CreateOrderInput,
  Order,
  OrderItem,
  OrderItemInput,
} from '../../domain/order';
import {
  InvalidOrderError,
  OrderPersistenceError,
} from '../../domain/order-errors';
import { OrdersTableConfig } from '../config/orders-table.config';

export interface DynamoDbClient {
  send(command: any): Promise<any>;
}

export interface OrderIdGenerator {
  generate?(): string;
  nextId?(): string;
  generateId?(): string;
}

export interface Clock {
  now?(): Date | string;
  nowIso?(): string;
}

const DEFAULT_ORDER_ENTITY_TYPE = 'ORDER';

export class OrderAlreadyExistsError extends Error {
  readonly code = 'ORDER_ALREADY_EXISTS';
  readonly statusCode = 409;
  readonly orderId: string;

  constructor(orderId: string) {
    super(`An order with id ${orderId} already exists.`);
    this.name = 'OrderAlreadyExistsError';
    this.orderId = orderId;
  }
}

/**
 * Adaptador de persistencia que construye la orden inicial y la escribe con
 * una condicion de no existencia para no sobrescribir un identificador previo.
 */
export class DynamoOrderCreator implements OrderCreatorPort {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
    private readonly ids: OrderIdGenerator,
    private readonly clock: Clock,
  ) {}

  async create(input: CreateOrderInput): Promise<Order>;
  async create(order: Order): Promise<void>;
  async create(input: CreateOrderInput | Order): Promise<Order | void> {
    throw new Error('TODO(reto): create');
  }

  private buildOrder(input: CreateOrderInput): Order {
    throw new Error('TODO(reto): buildOrder');
  }

  private readOrderId(): string {
    throw new Error('TODO(reto): readOrderId');
  }

  private readTimestamp(): string {
    throw new Error('TODO(reto): readTimestamp');
  }

  private async persist(order: Order): Promise<void> {
    throw new Error('TODO(reto): persist');
  }
}

function readRequiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`The field ${field} is required.`);
  }

  return value.trim();
}

function readCurrency(value: unknown): string {
  if (typeof value !== 'string' || !/^[A-Za-z]{3}$/.test(value.trim())) {
    throw new InvalidOrderError(
      'The currency must be a three-letter ISO code.',
    );
  }

  return value.trim().toUpperCase();
}

function readItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InvalidOrderError(
      'The order must contain at least one item.',
    );
  }

  return value.map((item, index) => readItem(item, index));
}

function readItem(raw: unknown, index: number): OrderItem {
  if (typeof raw !== 'object' || raw === null) {
    throw new InvalidOrderError(`The item at position ${index} is invalid.`);
  }

  const candidate = raw as Partial<OrderItemInput>;
  const productId = readRequiredString(
    candidate.productId,
    `items[${index}].productId`,
  );
  const productName = readRequiredString(
    candidate.productName,
    `items[${index}].productName`,
  );

  if (
    typeof candidate.quantity !== 'number' ||
    !Number.isInteger(candidate.quantity) ||
    candidate.quantity <= 0
  ) {
    throw new InvalidOrderError(
      `The item at position ${index} must have a quantity greater than zero.`,
    );
  }

  if (
    typeof candidate.unitPrice !== 'number' ||
    !Number.isFinite(candidate.unitPrice) ||
    candidate.unitPrice < 0
  ) {
    throw new InvalidOrderError(
      `The item at position ${index} must have a unit price greater than or equal to zero.`,
    );
  }

  return {
    productId,
    productName,
    quantity: candidate.quantity,
    unitPrice: roundMoney(candidate.unitPrice),
  };
}

function calculateTotal(items: OrderItem[]): number {
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  return roundMoney(total);
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isPersistedOrder(
  value: CreateOrderInput | Order,
): value is Order {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<Order>;

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.version === 'number' &&
    typeof candidate.status === 'string' &&
    typeof candidate.totalAmount === 'number' &&
    Array.isArray(candidate.items)
  );
}

function getErrorName(error: unknown): string {
  if (error instanceof Error) {
    return error.name;
  }

  if (typeof error === 'object' && error !== null && 'name' in error) {
    return String((error as { name: unknown }).name);
  }

  return 'UnknownError';
}

// === ARCHIVO: api/src/orders/infrastructure/persistence/dynamo-order-reader.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

import { OrderReaderPort } from '../../application/ports/order-reader.port';
import {
  ListOrdersQuery,
  Order,
  OrderItem,
  OrderPage,
  OrderStatus,
} from '../../domain/order';
import {
  InvalidOrderError,
  OrderNotFoundError,
  OrderPersistenceError,
} from '../../domain/order-errors';
import { OrdersTableConfig } from '../config/orders-table.config';

export interface DynamoDbClient {
  send(command: any): Promise<any>;
}

interface QueryOutput {
  Items?: unknown;
  LastEvaluatedKey?: unknown;
}

interface GetOutput {
  Item?: unknown;
}

const DEFAULT_PAGE_LIMIT = 20;
const MAX_PAGE_LIMIT = 100;
const DEFAULT_ENTITY_TYPE_INDEX = 'entityType-createdAt-index';
const DEFAULT_ORDER_ENTITY_TYPE = 'ORDER';

export class OrderReadDependencyError extends OrderPersistenceError {
  constructor(
    message = 'The orders could not be read because the storage dependency is unavailable.',
  ) {
    super(message);
    this.name = 'OrderReadDependencyError';
  }
}

/**
 * Adaptador de lectura que consulta el indice de ordenes y reconstruye el
 * modelo de dominio sin exponer atributos internos de persistencia.
 */
export class DynamoOrderReader implements OrderReaderPort {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
  ) {}

  async list(query: ListOrdersQuery = {}): Promise<OrderPage> {
    throw new Error('TODO(reto): list');
  }

  async get(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): get');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  private requireTableName(): string {
    throw new Error('TODO(reto): requireTableName');
  }

  private toOrder(value: unknown): Order {
    throw new Error('TODO(reto): toOrder');
  }

  private toOrderItem(value: unknown): OrderItem {
    throw new Error('TODO(reto): toOrderItem');
  }
}

function normalizeLimit(limit: number | undefined): number {
  if (limit === undefined || limit === null) {
    return DEFAULT_PAGE_LIMIT;
  }

  if (!Number.isInteger(limit) || limit < 1) {
    throw new InvalidOrderError(
      'The limit query parameter must be a positive integer.',
    );
  }

  return Math.min(limit, MAX_PAGE_LIMIT);
}

function normalizeCursor(
  cursor: string | undefined,
): Record<string, unknown> | undefined {
  if (typeof cursor !== 'string' || cursor.trim().length === 0) {
    return undefined;
  }

  const normalized = cursor.trim();
  const decoded = decodeCursor(normalized);

  return decoded ?? { orderId: normalized };
}

function decodeCursor(cursor: string): Record<string, unknown> | undefined {
  const candidates = [cursor];

  try {
    candidates.push(Buffer.from(cursor, 'base64url').toString('utf8'));
  } catch {
    // Se intenta interpretar el cursor como texto plano.
  }

  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);

      if (isNonEmptyRecord(parsed)) {
        return parsed;
      }
    } catch {
      // Se prueba con la siguiente representacion del cursor.
    }
  }

  return undefined;
}

function encodeCursor(key: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyRecord(
  value: unknown,
): value is Record<string, unknown> {
  return isRecord(value) && Object.keys(value).length > 0;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    Number.isFinite(Number(value))
  ) {
    return Number(value);
  }

  return undefined;
}

function readOrderStatus(value: unknown): OrderStatus {
  return value === 'CONFIRMED' ||
    value === 'CANCELLED' ||
    value === 'PENDING'
    ? value
    : 'PENDING';
}

function calculateTotal(items: OrderItem[]): number {
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  return Math.round((total + Number.EPSILON) * 100) / 100;
}

// === ARCHIVO: api/src/orders/infrastructure/persistence/dynamo-order-updater.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { UpdateCommand } from '@aws-sdk/lib-dynamodb';

import { Clock } from '../../application/ports/identity-and-time.ports';
import { OrderUpdaterPort } from '../../application/ports/order-updater.port';
import {
  InvalidOrderError,
  OrderPersistenceError,
  OrdersError,
  OrderVersionConflictError,
} from '../../domain/order-errors';
import {
  Order,
  OrderItem,
  OrderStatus,
  UpdateOrderInput,
} from '../../domain/order';
import { OrdersTableConfig } from '../config/orders-table.config';
import { DynamoDbClient } from './orders-table.gateway';

const ALLOWED_UPDATE_FIELDS = new Set([
  'expectedVersion',
  'customerId',
  'items',
  'currency',
  'status',
]);

const IMMUTABLE_FIELDS = new Set([
  'id',
  'orderId',
  'createdAt',
  'updatedAt',
  'version',
  'totalAmount',
]);

interface MutableChanges {
  customerId?: string;
  items?: OrderItem[];
  currency?: string;
  status?: 'CONFIRMED' | 'CANCELLED';
  totalAmount?: number;
}

interface UpdateExpressionParts {
  condition: string;
  update: string;
  names: Record<string, string>;
  values: Record<string, unknown>;
}

export class DynamoOrderUpdater implements OrderUpdaterPort {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
    private readonly clock: Clock,
  ) {}

  async update(
    orderId: string,
    input: UpdateOrderInput,
    expectedVersion: number,
  ): Promise<Order> {
    throw new Error('TODO(reto): update');
  }
}

function assertAllowedUpdateFields(input: UpdateOrderInput): void {
  if (!isRecord(input)) {
    throw new InvalidOrderError('The update payload must be an object.');
  }

  for (const field of Object.keys(input)) {
    if (ALLOWED_UPDATE_FIELDS.has(field)) {
      continue;
    }

    const reason = IMMUTABLE_FIELDS.has(field)
      ? `Field ${field} is immutable and cannot be updated.`
      : `Field ${field} is not allowed in an order update.`;

    throw new InvalidOrderError(reason, [reason]);
  }
}

function resolveExpectedVersion(
  input: UpdateOrderInput,
  expectedVersion: number,
): number {
  const rawArgument: unknown = expectedVersion;
  const rawDeclared: unknown = input.expectedVersion;
  const argument = readPositiveInteger(rawArgument);
  const declared = readPositiveInteger(rawDeclared);

  if (
    rawArgument !== undefined &&
    rawArgument !== null &&
    argument === undefined
  ) {
    throw new InvalidOrderError('expectedVersion must be a positive integer.', [
      'expectedVersion must be greater than zero.',
    ]);
  }

  if (
    rawDeclared !== undefined &&
    rawDeclared !== null &&
    declared === undefined
  ) {
    throw new InvalidOrderError('expectedVersion must be a positive integer.', [
      'expectedVersion must be greater than zero.',
    ]);
  }

  if (
    argument !== undefined &&
    declared !== undefined &&
    argument !== declared
  ) {
    throw new InvalidOrderError(
      'The expectedVersion argument does not match the update payload.',
      ['Use a single expectedVersion value for the update.'],
    );
  }

  const resolved = argument ?? declared;
  if (resolved === undefined) {
    throw new InvalidOrderError('expectedVersion is required.', [
      'Provide the version observed by the caller before updating.',
    ]);
  }

  return resolved;
}

function readChanges(input: UpdateOrderInput): MutableChanges {
  const changes: MutableChanges = {};
  let hasChanges = false;

  if (input.customerId !== undefined) {
    changes.customerId = readRequiredText(
      input.customerId,
      'customerId',
    );
    hasChanges = true;
  }

  if (input.items !== undefined) {
    const items = readOrderItems(input.items);
    changes.items = items;
    changes.totalAmount = calculateTotal(items);
    hasChanges = true;
  }

  if (input.currency !== undefined) {
    changes.currency = readCurrency(input.currency);
    hasChanges = true;
  }

  if (input.status !== undefined) {
    changes.status = readUpdatableStatus(input.status);
    hasChanges = true;
  }

  if (!hasChanges) {
    throw new InvalidOrderError(
      'At least one mutable field must be provided.',
      ['Provide customerId, items, currency or status.'],
    );
  }

  return changes;
}

function readRequiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`${field} must be a non-empty string.`, [
      `${field} is required.`,
    ]);
  }

  return value.trim();
}

function readCurrency(value: unknown): string {
  if (typeof value !== 'string' || !/^[A-Za-z]{3}$/.test(value.trim())) {
    throw new InvalidOrderError('currency must be a three-letter ISO code.', [
      'currency must contain exactly three letters.',
    ]);
  }

  return value.trim().toUpperCase();
}

function readUpdatableStatus(value: unknown): 'CONFIRMED' | 'CANCELLED' {
  if (value !== 'CONFIRMED' && value !== 'CANCELLED') {
    throw new InvalidOrderError(
      'status must be CONFIRMED or CANCELLED.',
      ['Only CONFIRMED and CANCELLED are valid target statuses.'],
    );
  }

  return value;
}

function readOrderItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InvalidOrderError('items must contain at least one item.', [
      'items must not be empty.',
    ]);
  }

  return value.map((item, index) => readOrderItem(item, index));
}

function readOrderItem(value: unknown, index: number): OrderItem {
  if (!isRecord(value)) {
    throw new InvalidOrderError(`items[${index}] must be an object.`);
  }

  const productId = readRequiredText(
    value.productId,
    `items[${index}].productId`,
  );
  const productName = readRequiredText(
    value.productName,
    `items[${index}].productName`,
  );

  if (
    typeof value.quantity !== 'number' ||
    !Number.isInteger(value.quantity) ||
    value.quantity <= 0
  ) {
    throw new InvalidOrderError(
      `items[${index}].quantity must be a positive integer.`,
      ['quantity must be greater than zero.'],
    );
  }

  if (
    typeof value.unitPrice !== 'number' ||
    !Number.isFinite(value.unitPrice) ||
    value.unitPrice < 0
  ) {
    throw new InvalidOrderError(
      `items[${index}].unitPrice must be a non-negative number.`,
      ['unitPrice must be zero or greater.'],
    );
  }

  return {
    productId,
    productName,
    quantity: value.quantity,
    unitPrice: roundMoney(value.unitPrice),
  };
}

function calculateTotal(items: OrderItem[]): number {
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  return roundMoney(total);
}

function readClockTimestamp(clock: Clock): string {
  const now: unknown = clock.now();

  if (now instanceof Date && !Number.isNaN(now.getTime())) {
    return now.toISOString();
  }

  if (typeof now === 'string') {
    const parsed = new Date(now);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  throw new OrderPersistenceError(
    'The system clock returned an invalid timestamp.',
  );
}

function requireTableName(config: OrdersTableConfig): string {
  const tableName = config?.tableName;

  if (typeof tableName !== 'string' || tableName.trim().length === 0) {
    throw new OrderPersistenceError('The orders table is not configured.');
  }

  return tableName.trim();
}

function buildUpdateExpression(
  changes: MutableChanges,
  expectedVersion: number,
  updatedAt: string,
): UpdateExpressionParts {
  const names: Record<string, string> = {
    '#orderId': 'orderId',
    '#version': 'version',
    '#updatedAt': 'updatedAt',
  };
  const values: Record<string, unknown> = {
    ':expectedVersion': expectedVersion,
    ':nextVersion': expectedVersion + 1,
    ':updatedAt': updatedAt,
  };
  const assignments = ['#version = :nextVersion', '#updatedAt = :updatedAt'];

  if (changes.customerId !== undefined) {
    names['#customerId'] = 'customerId';
    values[':customerId'] = changes.customerId;
    assignments.push('#customerId = :customerId');
  }

  if (changes.items !== undefined) {
    names['#items'] = 'items';
    values[':items'] = changes.items;
    assignments.push('#items = :items');
  }

  if (changes.totalAmount !== undefined) {
    names['#totalAmount'] = 'totalAmount';
    values[':totalAmount'] = changes.totalAmount;
    assignments.push('#totalAmount = :totalAmount');
  }

  if (changes.currency !== undefined) {
    names['#currency'] = 'currency';
    values[':currency'] = changes.currency;
    assignments.push('#currency = :currency');
  }

  if (changes.status !== undefined) {
    names['#status'] = 'status';
    values[':status'] = changes.status;
    assignments.push('#status = :status');
  }

  return {
    condition: 'attribute_exists(#orderId) AND #version = :expectedVersion',
    update: `SET ${assignments.join(', ')}`,
    names,
    values,
  };
}

function toOrder(
  value: unknown,
  fallbackOrderId: string,
  fallbackVersion: number,
  fallbackUpdatedAt: string,
): Order {
  if (!isRecord(value)) {
    throw new OrderPersistenceError(
      'The storage response did not include the updated order.',
    );
  }

  const customerId = readStoredText(value.customerId);
  const currency = readStoredText(value.currency);
  const createdAt = readStoredText(value.createdAt);

  if (
    customerId === undefined ||
    currency === undefined ||
    createdAt === undefined ||
    !Array.isArray(value.items)
  ) {
    throw new OrderPersistenceError(
      'The stored order has an invalid shape.',
    );
  }

  const items = value.items.map((item, index) =>
    readStoredOrderItem(item, index),
  );
  const id =
    readStoredText(value.orderId) ??
    readStoredText(value.id) ??
    fallbackOrderId;

  return {
    id,
    customerId,
    items,
    status: readStoredStatus(value.status),
    currency,
    totalAmount:
      readStoredMoney(value.totalAmount) ?? calculateTotal(items),
    version: readStoredVersion(value.version) ?? fallbackVersion,
    createdAt,
    updatedAt: readStoredText(value.updatedAt) ?? fallbackUpdatedAt,
  };
}

function readStoredOrderItem(value: unknown, index: number): OrderItem {
  if (!isRecord(value)) {
    throw new OrderPersistenceError(
      `The stored order item at index ${index} is invalid.`,
    );
  }

  const productId = readStoredText(value.productId);
  const productName = readStoredText(value.productName);
  const unitPrice = readStoredMoney(value.unitPrice);

  if (
    productId === undefined ||
    productName === undefined ||
    typeof value.quantity !== 'number' ||
    !Number.isInteger(value.quantity) ||
    value.quantity <= 0 ||
    unitPrice === undefined
  ) {
    throw new OrderPersistenceError(
      `The stored order item at index ${index} is invalid.`,
    );
  }

  return {
    productId,
    productName,
    quantity: value.quantity,
    unitPrice,
  };
}

function readStoredStatus(value: unknown): OrderStatus {
  if (value === 'PENDING' || value === 'CONFIRMED' || value === 'CANCELLED') {
    return value;
  }

  throw new OrderPersistenceError('The stored order has an invalid status.');
}

function readStoredText(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length === 0 ? undefined : normalized;
}

function readStoredMoney(value: unknown): number | undefined {
  const numeric =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim().length > 0
        ? Number(value)
        : Number.NaN;

  if (!Number.isFinite(numeric) || numeric < 0) {
    return undefined;
  }

  return roundMoney(numeric);
}

function readStoredVersion(value: unknown): number | undefined {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1
    ? value
    : undefined;
}

function readPositiveInteger(value: unknown): number | undefined {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1
    ? value
    : undefined;
}

function isConditionalCheckFailed(error: unknown): boolean {
  const record = asRecord(error);
  if (!record) {
    return false;
  }

  return [record.name, record.code, record.Code, record.__type].some(
    (candidate) =>
      typeof candidate === 'string' &&
      (candidate === 'ConditionalCheckFailedException' ||
        candidate.endsWith('#ConditionalCheckFailedException')),
  );
}

function readFailureVersion(error: unknown): number | undefined {
  const record = asRecord(error);
  if (!record) {
    return undefined;
  }

  const item = asRecord(record.Item) ?? asRecord(record.item);
  return item ? readStoredVersion(item.version) : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return isRecord(value) ? value : undefined;
}

function attachCause<T extends Error>(error: T, cause: unknown): T {
  Object.defineProperty(error, 'cause', {
    configurable: true,
    enumerable: false,
    value: cause,
    writable: false,
  });

  return error;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// === ARCHIVO: api/src/orders/infrastructure/persistence/dynamo-order-deleter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';

import { OrderDeleterPort } from '../../application/ports/order-deleter.port';
import {
  InvalidOrderError,
  OrderNotFoundError,
  OrderPersistenceError,
  OrdersError,
  OrderVersionConflictError,
} from '../../domain/order-errors';
import { OrdersTableConfig } from '../config/orders-table.config';
import { DynamoDbClient } from './orders-table.gateway';

const DEFAULT_DELETION_ERROR_MESSAGE =
  'The order could not be deleted because the storage dependency is unavailable.';

export class OrderDeletionError extends OrderPersistenceError {
  constructor(message: string = DEFAULT_DELETION_ERROR_MESSAGE, cause?: unknown) {
    super(message);
    this.name = 'OrderDeletionError';

    if (cause !== undefined) {
      Object.defineProperty(this, 'cause', {
        configurable: true,
        enumerable: false,
        value: cause,
        writable: false,
      });
    }
  }
}

export class DynamoOrderDeleter implements OrderDeleterPort {
  constructor(
    private readonly client: DynamoDbClient,
    private readonly config: OrdersTableConfig,
  ) {}

  async delete(orderId: string, expectedVersion?: number): Promise<void> {
    throw new Error('TODO(reto): delete');
  }
}

function readRequiredOrderId(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError('orderId must be a non-empty string.', [
      'orderId is required.',
    ]);
  }

  return value.trim();
}

function readOptionalVersion(value: unknown): number | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1
  ) {
    throw new InvalidOrderError('version must be a positive integer.', [
      'version must be greater than zero when it is provided.',
    ]);
  }

  return value;
}

function requireTableName(config: OrdersTableConfig): string {
  const tableName = config?.tableName;

  if (typeof tableName !== 'string' || tableName.trim().length === 0) {
    throw new OrderPersistenceError('The orders table is not configured.');
  }

  return tableName.trim();
}

function isConditionalCheckFailed(error: unknown): boolean {
  const record = asRecord(error);
  if (!record) {
    return false;
  }

  return [record.name, record.code, record.Code, record.__type].some(
    (candidate) =>
      typeof candidate === 'string' &&
      (candidate === 'ConditionalCheckFailedException' ||
        candidate.endsWith('#ConditionalCheckFailedException')),
  );
}

function readFailureVersion(error: unknown): number | undefined {
  const record = asRecord(error);
  if (!record) {
    return undefined;
  }

  const item = asRecord(record.Item) ?? asRecord(record.item);
  if (!item) {
    return undefined;
  }

  const version = item.version;
  return typeof version === 'number' &&
    Number.isInteger(version) &&
    version >= 1
    ? version
    : undefined;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import {
  DynamoDbClient,
  OrdersTableGateway,
} from '../orders/infrastructure/persistence/orders-table.gateway';

class FakeDynamoDbClient implements DynamoDbClient {
  readonly commands: unknown[] = [];

  constructor(
    private readonly responder: (command: unknown) => Promise<unknown>,
  ) {}

  send(command: any): Promise<any> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function buildConfig(
  overrides: Partial<OrdersTableConfig> = {},
): OrdersTableConfig {
  return {
    region: 'us-east-1',
    tableName: 'orders-table',
    endpoint: undefined,
    entityTypeIndexName: 'entityType-createdAt-index',
    orderEntityType: 'ORDER',
    ...overrides,
  };
}

describe('OrdersTableGateway', () => {
  it('informa lista una tabla activa con configuracion completa', async () => {
    const client = new FakeDynamoDbClient(async () => ({
      Table: {
        TableName: 'orders-table',
        TableStatus: 'ACTIVE',
      },
    }));
    const gateway = new OrdersTableGateway(client, buildConfig());

    const readiness = await gateway.check();

    expect(readiness).toMatchObject({
      ready: true,
      tableName: 'orders-table',
      status: 'ACTIVE',
    });
    expect(readiness.message).toContain('orders-table');
    expect(client.commands).toHaveLength(1);

    const command = client.commands[0] as {
      input: { TableName: string };
    };
    expect(command.input).toEqual({ TableName: 'orders-table' });
  });

  it('rechaza la configuracion sin nombre de tabla', async () => {
    const client = new FakeDynamoDbClient(async () => {
      throw new Error('The client must not be called.');
    });
    const gateway = new OrdersTableGateway(
      client,
      buildConfig({ tableName: '' }),
    );

    const readiness = await gateway.check();

    expect(readiness.ready).toBe(false);
    expect(readiness.status).toBe('CONFIGURATION_ERROR');
    expect(readiness.message).toContain('ORDERS_TABLE_NAME');
    expect(client.commands).toHaveLength(0);
  });

  it('distingue una tabla inexistente', async () => {
    const client = new FakeDynamoDbClient(async () => {
      const error = new Error('Resource not found');
      error.name = 'ResourceNotFoundException';
      throw error;
    });
    const gateway = new OrdersTableGateway(client, buildConfig());

    const readiness = await gateway.check();

    expect(readiness).toMatchObject({
      ready: false,
      status: 'TABLE_NOT_FOUND',
    });
    expect(readiness.message).not.toContain('Resource not found');
    expect(readiness.message).not.toContain('stack');
  });

  it('aisla un fallo del proveedor', async () => {
    const client = new FakeDynamoDbClient(async () => {
      const error = new Error('connect ETIMEDOUT 10.0.0.1:443');
      error.name = 'TimeoutError';
      throw error;
    });
    const gateway = new OrdersTableGateway(client, buildConfig());

    const readiness = await gateway.check();

    expect(readiness).toMatchObject({
      ready: false,
      status: 'DEPENDENCY_UNAVAILABLE',
    });
    expect(readiness.message).not.toContain('ETIMEDOUT');
    expect(gateway.getLastDiagnostic()).toBe('TimeoutError');
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { CreateOrderInput } from '../orders/domain/order';
import { InvalidOrderError } from '../orders/domain/order-errors';
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import {
  DynamoOrderCreator,
  OrderAlreadyExistsError,
} from '../orders/infrastructure/persistence/dynamo-order-creator';

class FakeDynamoDbClient {
  readonly commands: unknown[] = [];

  constructor(
    private readonly responder: (command: unknown) => Promise<unknown> = async () => ({}),
  ) {}

  send(command: any): Promise<any> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function buildConfig(
  overrides: Partial<OrdersTableConfig> = {},
): OrdersTableConfig {
  return {
    region: 'us-east-1',
    tableName: 'orders-table',
    endpoint: undefined,
    entityTypeIndexName: 'entityType-createdAt-index',
    orderEntityType: 'ORDER',
    ...overrides,
  };
}

function buildCreator(
  client: FakeDynamoDbClient,
  overrides: Partial<OrdersTableConfig> = {},
): DynamoOrderCreator {
  return new DynamoOrderCreator(
    client,
    buildConfig(overrides),
    { generate: () => 'order-123' },
    { now: () => new Date('2026-02-03T04:05:06.000Z') },
  );
}

function validInput(): CreateOrderInput {
  return {
    customerId: 'customer-9',
    currency: 'usd',
    items: [
      {
        productId: 'p-1',
        productName: 'Mechanical keyboard',
        quantity: 2,
        unitPrice: 50.25,
      },
      {
        productId: 'p-2',
        productName: 'Mouse',
        quantity: 1,
        unitPrice: 19.5,
      },
    ],
  };
}

describe('DynamoOrderCreator', () => {
  it('crea una orden y la persiste con una escritura condicional', async () => {
    const client = new FakeDynamoDbClient();
    const creator = buildCreator(client);

    const order = await creator.create(validInput());

    expect(order).toMatchObject({
      id: 'order-123',
      customerId: 'customer-9',
      status: 'PENDING',
      currency: 'USD',
      totalAmount: 120,
      version: 1,
      createdAt: '2026-02-03T04:05:06.000Z',
      updatedAt: '2026-02-03T04:05:06.000Z',
    });
    expect(order.items).toHaveLength(2);
    expect(client.commands).toHaveLength(1);

    const put = client.commands[0] as {
      input: {
        TableName: string;
        ConditionExpression: string;
        Item: Record<string, unknown>;
      };
    };

    expect(put.input.TableName).toBe('orders-table');
    expect(put.input.ConditionExpression).toBe(
      'attribute_not_exists(orderId)',
    );
    expect(put.input.Item).toMatchObject({
      orderId: 'order-123',
      entityType: 'ORDER',
      customerId: 'customer-9',
      status: 'PENDING',
      currency: 'USD',
      totalAmount: 120,
      version: 1,
      createdAt: '2026-02-03T04:05:06.000Z',
      updatedAt: '2026-02-03T04:05:06.000Z',
    });
  });

  it('rechaza una orden sin lineas validas antes de escribir', async () => {
    const invalidInputs: CreateOrderInput[] = [
      {
        customerId: 'customer-9',
        currency: 'USD',
        items: [],
      },
      {
        customerId: 'customer-9',
        currency: 'USD',
        items: [
          {
            productId: 'p-1',
            productName: 'Mechanical keyboard',
            quantity: 0,
            unitPrice: 10,
          },
        ],
      },
    ];

    for (const input of invalidInputs) {
      const client = new FakeDynamoDbClient();
      const creator = buildCreator(client);

      await expect(creator.create(input)).rejects.toBeInstanceOf(
        InvalidOrderError,
      );
      expect(client.commands).toHaveLength(0);
    }
  });

  it('traduce una colision de identificador a orden duplicada', async () => {
    const client = new FakeDynamoDbClient(async () => {
      const error = new Error('Conditional check failed');
      error.name = 'ConditionalCheckFailedException';
      throw error;
    });
    const creator = buildCreator(client);

    await expect(creator.create(validInput())).rejects.toMatchObject({
      name: 'OrderAlreadyExistsError',
      code: 'ORDER_ALREADY_EXISTS',
      orderId: 'order-123',
      statusCode: 409,
    });
    expect(client.commands).toHaveLength(1);
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import { OrderNotFoundError } from '../orders/domain/order-errors';
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import {
  DynamoOrderReader,
  OrderReadDependencyError,
} from '../orders/infrastructure/persistence/dynamo-order-reader';
import { DynamoDbClient } from '../orders/infrastructure/persistence/orders-table.gateway';

class FakeDynamoDbClient implements DynamoDbClient {
  readonly commands: unknown[] = [];

  constructor(
    private readonly responder: (command: unknown) => Promise<unknown> = async () => ({}),
  ) {}

  async send(command: any): Promise<any> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function buildConfig(overrides: Partial<OrdersTableConfig> = {}): OrdersTableConfig {
  return {
    region: 'us-east-1',
    tableName: 'orders-test',
    entityTypeIndexName: 'entityType-createdAt-index',
    orderEntityType: 'ORDER',
    ...overrides,
  };
}

function buildStoredOrder(
  orderId: string,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    orderId,
    entityType: 'ORDER',
    customerId: `customer-${orderId}`,
    items: [
      {
        productId: 'product-1',
        productName: 'Mechanical keyboard',
        quantity: 1,
        unitPrice: 89.9,
      },
    ],
    status: 'PENDING',
    currency: 'USD',
    totalAmount: 89.9,
    version: 1,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-01-10T10:00:00.000Z',
    ...overrides,
  };
}

function readCommandInput(command: unknown): Record<string, any> {
  if (typeof command !== 'object' || command === null || !('input' in command)) {
    throw new Error('The captured command does not expose an input.');
  }

  const input = (command as { input?: unknown }).input;
  if (typeof input !== 'object' || input === null) {
    throw new Error('The captured command input is invalid.');
  }

  return input as Record<string, any>;
}

async function captureRejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject, but it resolved.');
}

describe('DynamoOrderReader', () => {
  it('devuelve una pagina de ordenes y el token siguiente', async () => {
    const lastEvaluatedKey = {
      orderId: 'order-2',
      entityType: 'ORDER',
      createdAt: '2026-01-11T10:00:00.000Z',
    };
    const client = new FakeDynamoDbClient(async () => ({
      Items: [
        buildStoredOrder('order-2'),
        buildStoredOrder('order-1', { customerId: 'customer-1' }),
      ],
      LastEvaluatedKey: lastEvaluatedKey,
    }));
    const reader = new DynamoOrderReader(client, buildConfig());
    const cursorKey = {
      orderId: 'order-0',
      entityType: 'ORDER',
      createdAt: '2026-01-09T10:00:00.000Z',
    };
    const cursor = Buffer.from(JSON.stringify(cursorKey), 'utf8').toString('base64url');

    const page = await reader.list({ limit: 2, cursor });

    expect(page.items).toHaveLength(2);
    expect(page.items[0]).toMatchObject({
      id: 'order-2',
      customerId: 'customer-order-2',
      status: 'PENDING',
      totalAmount: 89.9,
      version: 1,
    });
    expect(page.items[1]).toMatchObject({
      id: 'order-1',
      customerId: 'customer-1',
    });
    expect(typeof page.nextCursor).toBe('string');
    expect(page.nextCursor!.length).toBeGreaterThan(0);

    const commandInput = readCommandInput(client.commands[0]);
    expect(commandInput.Limit).toBe(2);
    expect(commandInput.ExclusiveStartKey).toEqual(cursorKey);
  });

  it('devuelve ORDER_NOT_FOUND cuando la orden no existe', async () => {
    const client = new FakeDynamoDbClient(async () => ({}));
    const reader = new DynamoOrderReader(client, buildConfig());

    const error = await captureRejection(reader.get('missing-order'));

    expect(error).toBeInstanceOf(OrderNotFoundError);
    expect((error as OrderNotFoundError).orderId).toBe('missing-order');
  });

  it('traduce un fallo de lectura sin exponer el proveedor', async () => {
    const cause = Object.assign(new Error('capacity details from the provider'), {
      name: 'ProvisionedThroughputExceededException',
    });
    const client = new FakeDynamoDbClient(async () => {
      throw cause;
    });
    const reader = new DynamoOrderReader(client, buildConfig());

    const error = await captureRejection(reader.list({ limit: 5 }));

    expect(error).toBeInstanceOf(OrderReadDependencyError);
    expect((error as Error).message).not.toContain('capacity details');
  });
});

// === ARCHIVO: api/src/acceptance/f4.test.ts ===
import {
  InvalidOrderError,
  OrderVersionConflictError,
} from '../orders/domain/order-errors';
import {
  Order,
  UpdateOrderInput,
} from '../orders/domain/order';
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import { DynamoOrderUpdater } from '../orders/infrastructure/persistence/dynamo-order-updater';
import { DynamoDbClient } from '../orders/infrastructure/persistence/orders-table.gateway';

const NOW = new Date('2026-02-01T12:00:00.000Z');
const CREATED_AT = '2026-01-15T08:30:00.000Z';

class FakeDynamoDbClient implements DynamoDbClient {
  readonly commands: unknown[] = [];

  constructor(
    private readonly responder: (command: unknown) => Promise<unknown> = async () => ({}),
  ) {}

  async send(command: any): Promise<any> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function buildConfig(overrides: Partial<OrdersTableConfig> = {}): OrdersTableConfig {
  return {
    region: 'us-east-1',
    tableName: 'orders-test',
    entityTypeIndexName: 'entityType-createdAt-index',
    orderEntityType: 'ORDER',
    ...overrides,
  };
}

function buildStoredOrder(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    orderId: 'order-1',
    entityType: 'ORDER',
    customerId: 'customer-2',
    items: [
      {
        productId: 'product-1',
        productName: 'Mechanical keyboard',
        quantity: 2,
        unitPrice: 45.5,
      },
    ],
    status: 'PENDING',
    currency: 'USD',
    totalAmount: 91,
    version: 4,
    createdAt: CREATED_AT,
    updatedAt: NOW.toISOString(),
    ...overrides,
  };
}

function readCommandInput(command: unknown): Record<string, any> {
  if (typeof command !== 'object' || command === null || !('input' in command)) {
    throw new Error('The captured command does not expose an input.');
  }

  const input = (command as { input?: unknown }).input;
  if (typeof input !== 'object' || input === null) {
    throw new Error('The captured command input is invalid.');
  }

  return input as Record<string, any>;
}

async function captureRejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject, but it resolved.');
}

describe('DynamoOrderUpdater', () => {
  it('actualiza campos permitidos e incrementa la version', async () => {
    const client = new FakeDynamoDbClient(async () => ({
      Attributes: buildStoredOrder(),
    }));
    const updater = new DynamoOrderUpdater(client, buildConfig(), {
      now: () => NOW,
    });
    const input: UpdateOrderInput = {
      expectedVersion: 3,
      customerId: 'customer-2',
      items: [
        {
          productId: 'product-1',
          productName: 'Mechanical keyboard',
          quantity: 2,
          unitPrice: 45.5,
        },
      ],
      currency: 'usd',
    };

    const order: Order = await updater.update('order-1', input, 3);

    expect(order).toMatchObject({
      id: 'order-1',
      customerId: 'customer-2',
      currency: 'USD',
      totalAmount: 91,
      version: 4,
      createdAt: CREATED_AT,
      updatedAt: NOW.toISOString(),
    });

    const commandInput = readCommandInput(client.commands[0]);
    expect(commandInput.TableName).toBe('orders-test');
    expect(commandInput.Key).toEqual({ orderId: 'order-1' });
    expect(commandInput.ConditionExpression).toContain('attribute_exists');
    expect(commandInput.ConditionExpression).toContain(
      '#version = :expectedVersion',
    );
    expect(commandInput.ExpressionAttributeValues[':expectedVersion']).toBe(3);
    expect(commandInput.ExpressionAttributeValues[':nextVersion']).toBe(4);
    expect(commandInput.ExpressionAttributeValues[':customerId']).toBe(
      'customer-2',
    );
    expect(commandInput.ExpressionAttributeValues[':currency']).toBe('USD');
    expect(commandInput.ExpressionAttributeValues[':totalAmount']).toBe(91);
    expect(commandInput.UpdateExpression).not.toContain('#createdAt');
    expect(commandInput.UpdateExpression).not.toContain('#orderId');
  });

  it('traduce la condicion fallida a conflicto de version', async () => {
    const failure = Object.assign(new Error('conditional write failed'), {
      name: 'ConditionalCheckFailedException',
      Item: { orderId: 'order-1', version: 8 },
    });
    const client = new FakeDynamoDbClient(async () => {
      throw failure;
    });
    const updater = new DynamoOrderUpdater(client, buildConfig(), {
      now: () => NOW,
    });

    const error = await captureRejection(
      updater.update(
        'order-1',
        { expectedVersion: 3, customerId: 'customer-2' },
        3,
      ),
    );

    expect(error).toBeInstanceOf(OrderVersionConflictError);
    const conflict = error as OrderVersionConflictError;
    expect(conflict.orderId).toBe('order-1');
    expect(conflict.expectedVersion).toBe(3);
    expect(conflict.currentVersion).toBe(8);
    expect(client.commands).toHaveLength(1);
  });

  it('rechaza cambios de campos inmutables antes de escribir', async () => {
    const client = new FakeDynamoDbClient();
    const updater = new DynamoOrderUpdater(client, buildConfig(), {
      now: () => NOW,
    });
    const input = {
      expectedVersion: 3,
      customerId: 'customer-2',
      orderId: 'order-1',
      createdAt: CREATED_AT,
    } as unknown as UpdateOrderInput;

    const error = await captureRejection(
      updater.update('order-1', input, 3),
    );

    expect(error).toBeInstanceOf(InvalidOrderError);
    expect(client.commands).toHaveLength(0);
  });
});

// === ARCHIVO: api/src/acceptance/f5.test.ts ===
import { OrderNotFoundError } from '../orders/domain/order-errors';
import { OrdersTableConfig } from '../orders/infrastructure/config/orders-table.config';
import {
  DynamoOrderDeleter,
  OrderDeletionError,
} from '../orders/infrastructure/persistence/dynamo-order-deleter';
import { DynamoDbClient } from '../orders/infrastructure/persistence/orders-table.gateway';

class FakeDynamoDbClient implements DynamoDbClient {
  readonly commands: unknown[] = [];

  constructor(
    private readonly responder: (command: unknown) => Promise<unknown> = async () => ({}),
  ) {}

  async send(command: any): Promise<any> {
    this.commands.push(command);
    return this.responder(command);
  }
}

function buildConfig(overrides: Partial<OrdersTableConfig> = {}): OrdersTableConfig {
  return {
    region: 'us-east-1',
    tableName: 'orders-test',
    entityTypeIndexName: 'entityType-createdAt-index',
    orderEntityType: 'ORDER',
    ...overrides,
  };
}

function readCommandInput(command: unknown): Record<string, any> {
  if (typeof command !== 'object' || command === null || !('input' in command)) {
    throw new Error('The captured command does not expose an input.');
  }

  const input = (command as { input?: unknown }).input;
  if (typeof input !== 'object' || input === null) {
    throw new Error('The captured command input is invalid.');
  }

  return input as Record<string, any>;
}

async function captureRejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject, but it resolved.');
}

describe('DynamoOrderDeleter', () => {
  it('elimina una orden existente con una precondicion', async () => {
    const client = new FakeDynamoDbClient(async () => ({}));
    const deleter = new DynamoOrderDeleter(client, buildConfig());

    await deleter.delete('order-1', 7);

    expect(client.commands).toHaveLength(1);
    const commandInput = readCommandInput(client.commands[0]);
    expect(commandInput.TableName).toBe('orders-test');
    expect(commandInput.Key).toEqual({ orderId: 'order-1' });
    expect(commandInput.ConditionExpression).toContain('attribute_exists');
    expect(commandInput.ConditionExpression).toContain(
      '#version = :expectedVersion',
    );
    expect(commandInput.ExpressionAttributeValues[':expectedVersion']).toBe(7);
  });

  it('traduce la condicion fallida al eliminar una orden ausente', async () => {
    const failure = Object.assign(new Error('conditional write failed'), {
      name: 'ConditionalCheckFailedException',
    });
    const client = new FakeDynamoDbClient(async () => {
      throw failure;
    });
    const deleter = new DynamoOrderDeleter(client, buildConfig());

    const error = await captureRejection(deleter.delete('missing-order'));

    expect(error).toBeInstanceOf(OrderNotFoundError);
    expect((error as OrderNotFoundError).orderId).toBe('missing-order');
    expect(client.commands).toHaveLength(1);
  });

  it('aisla un fallo del cliente al eliminar', async () => {
    const cause = Object.assign(
      new Error('Provisioned throughput exceeded for table orders-prod'),
      { name: 'ProvisionedThroughputExceededException' },
    );
    const client = new FakeDynamoDbClient(async () => {
      throw cause;
    });
    const deleter = new DynamoOrderDeleter(client, buildConfig());

    const error = await captureRejection(deleter.delete('order-1'));

    expect(error).toBeInstanceOf(OrderDeletionError);
    expect((error as Error).message).not.toContain('Provisioned throughput');
    expect((error as { cause?: unknown }).cause).toBe(cause);
  });
});

// === ARCHIVO: api/src/orders/application/ports/order-updater.port.ts ===
import { Order, UpdateOrderInput } from '../../domain/order';

export const ORDER_UPDATER = Symbol.for('ORDER_UPDATER');
export const ORDER_UPDATER_PORT = ORDER_UPDATER;

/**
 * Datos necesarios para ejecutar una actualización condicional sobre una orden.
 * La versión esperada viaja separada del cuerpo para que la capa de aplicación
 * pueda validar el contrato HTTP antes de delegar en el adaptador de persistencia.
 */
export interface OrderUpdateCommand {
  readonly orderId: string;
  readonly input: UpdateOrderInput;
  readonly expectedVersion: number;
}

/**
 * Puerto de salida para modificar una orden existente sin reemplazar el agregado
 * completo. El adaptador debe conservar los atributos que no forman parte del
 * cambio, incrementar la versión e impedir escrituras concurrentes.
 *
 * La operación recibe siempre la versión esperada por el consumidor. Si la
 * orden no existe o la versión almacenada difiere, la implementación debe
 * propagar el error de dominio correspondiente en lugar de crear un registro o
 * aplicar una escritura incondicional.
 */
export interface OrderUpdater {
  update(
    orderId: string,
    input: UpdateOrderInput,
    expectedVersion: number,
  ): Promise<Order>;
}

export interface OrderUpdaterPort extends OrderUpdater {}

export type OrderUpdaterToken = typeof ORDER_UPDATER_PORT;

// === ARCHIVO: api/src/orders/application/ports/order-deleter.port.ts ===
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

// === ARCHIVO: api/src/orders/application/ports/orders-table-readiness.port.ts ===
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

// === ARCHIVO: api/src/orders/infrastructure/persistence/dynamodb-client.provider.ts ===
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Provider } from '@nestjs/common';
import {
  loadOrdersTableConfig,
  OrdersTableConfig,
} from '../config/orders-table.config';

export const DYNAMODB_DOCUMENT_CLIENT = Symbol.for('DYNAMODB_DOCUMENT_CLIENT');
export const DYNAMODB_CLIENT = DYNAMODB_DOCUMENT_CLIENT;
export const ORDERS_DYNAMODB_DOCUMENT_CLIENT = DYNAMODB_DOCUMENT_CLIENT;
export const ORDERS_DYNAMODB_CLIENT = DYNAMODB_DOCUMENT_CLIENT;
export const ORDERS_TABLE_CONFIG = Symbol.for('ORDERS_TABLE_CONFIG');

export interface DynamoDbClient {
  send(command: any): Promise<any>;
}

export type OrdersDynamoDbClient = DynamoDbClient;

// El SDK se mantiene en el servidor para no exponer credenciales ni detalles de AWS a la interfaz.
export function createDynamoDbDocumentClient(
  config: OrdersTableConfig,
): DynamoDBDocumentClient {
  const client = new DynamoDBClient({
    region: config.region,
    ...(config.endpoint ? { endpoint: config.endpoint } : {}),
  });

  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });
}

export const createDynamoDBDocumentClient = createDynamoDbDocumentClient;

export function createOrdersDynamoDbDocumentClient(): DynamoDBDocumentClient {
  return createDynamoDbDocumentClient(loadOrdersTableConfig());
}

export const ordersTableConfigProvider: Provider<OrdersTableConfig> = {
  provide: ORDERS_TABLE_CONFIG,
  useFactory: (): OrdersTableConfig => loadOrdersTableConfig(),
};

export const dynamodbDocumentClientProvider: Provider<DynamoDBDocumentClient> = {
  provide: DYNAMODB_DOCUMENT_CLIENT,
  useFactory: createOrdersDynamoDbDocumentClient,
};

// Alias del proveedor del cliente DynamoDB con el nombre que consume el módulo de órdenes.
export const DynamoDbClientProvider: Provider<DynamoDBDocumentClient> =
  dynamodbDocumentClientProvider;

export const dynamoDBDocumentClientProvider = dynamodbDocumentClientProvider;
export const dynamoDbDocumentClientProvider = dynamodbDocumentClientProvider;
export const dynamodbClientProvider = dynamodbDocumentClientProvider;
export const dynamoDBClientProvider = dynamodbDocumentClientProvider;
export const dynamoDbClientProvider = dynamodbDocumentClientProvider;

export const ordersDynamoDbProviders: Provider[] = [
  ordersTableConfigProvider,
  dynamodbDocumentClientProvider,
];

export const ORDERS_DYNAMODB_PROVIDERS = ordersDynamoDbProviders;

// === ARCHIVO: api/src/orders/interfaces/http/orders.requests.ts ===
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

import {
  CreateOrderInput,
  DeleteOrderQuery,
  ListOrdersQuery,
  Order,
  OrderItem,
  OrderItemInput,
  OrderPage,
  OrderStatus,
  UpdateOrderInput,
} from '../../domain/order';

export const ORDER_CURRENCY_PATTERN = /^[A-Za-z]{3}$/;
export const ORDER_MUTABLE_STATUSES = ['CONFIRMED', 'CANCELLED'] as const;

export type MutableOrderStatus = Extract<OrderStatus, 'CONFIRMED' | 'CANCELLED'>;

/**
 * Contrato HTTP de un ítem de orden. La validación se ejecuta en el borde para
 * rechazar peticiones malformadas antes de invocar a la capa de aplicación.
 */
export class OrderItemRequestDto implements OrderItemInput {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsString()
  @IsNotEmpty()
  productName: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unitPrice: number;
}

/**
 * Contrato HTTP para crear una orden. El cuerpo nunca incluye identificador,
 * estado, versión ni marcas de tiempo: esos valores los asigna el servidor.
 */
export class CreateOrderRequestDto implements CreateOrderInput {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => OrderItemRequestDto)
  items: OrderItemRequestDto[];

  @IsString()
  @Matches(ORDER_CURRENCY_PATTERN, {
    message: 'currency must be a three-letter ISO 4217 code',
  })
  currency: string;
}

/**
 * Contrato HTTP de actualización parcial. expectedVersion es obligatorio para
 * que la escritura condicional detecte concurrencia; los demás campos opcionales
 * solo se envían cuando el cliente quiere cambiarlos.
 */
export class UpdateOrderRequestDto implements UpdateOrderInput {
  @IsInt()
  @Min(1)
  expectedVersion: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  customerId?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => OrderItemRequestDto)
  items?: OrderItemRequestDto[];

  @IsOptional()
  @IsString()
  @Matches(ORDER_CURRENCY_PATTERN, {
    message: 'currency must be a three-letter ISO 4217 code',
  })
  currency?: string;

  @IsOptional()
  @IsIn(ORDER_MUTABLE_STATUSES as unknown as string[])
  status?: MutableOrderStatus;
}

export class ListOrdersQueryDto implements ListOrdersQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  cursor?: string;
}

export class DeleteOrderQueryDto implements DeleteOrderQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  version?: number;
}

export class OrderIdParamDto {
  @IsString()
  @IsNotEmpty()
  orderId: string;
}

export type CreateOrderResponseBody = Order;
export type GetOrderResponseBody = Order;
export type UpdateOrderResponseBody = Order;
export type ListOrdersResponseBody = OrderPage;
export type DeleteOrderResponseBody = void;

export interface ApiErrorResponseBody {
  statusCode: number;
  code: string;
  message: string;
  details?: string[];
}

export interface HttpResponseMetadata {
  readonly statusCode: number;
  readonly location?: string;
}

export const ORDERS_HTTP_ROUTES = {
  collection: 'orders',
  item: 'orders/:orderId',
  readiness: 'health/ready',
} as const;

function toOrderItemInput(item: OrderItemRequestDto): OrderItemInput {
  const normalized: OrderItem = {
    productId: item.productId.trim(),
    productName: item.productName.trim(),
    quantity: item.quantity,
    unitPrice: Math.round((item.unitPrice + Number.EPSILON) * 100) / 100,
  };

  return normalized;
}

export function toCreateOrderInput(dto: CreateOrderRequestDto): CreateOrderInput {
  return {
    customerId: dto.customerId.trim(),
    items: dto.items.map((item) => toOrderItemInput(item)),
    currency: dto.currency.trim().toUpperCase(),
  };
}

export function toUpdateOrderInput(dto: UpdateOrderRequestDto): UpdateOrderInput {
  const input: UpdateOrderInput = {
    expectedVersion: dto.expectedVersion,
  };

  if (dto.customerId !== undefined) {
    input.customerId = dto.customerId.trim();
  }

  if (dto.items !== undefined) {
    input.items = dto.items.map((item) => toOrderItemInput(item));
  }

  if (dto.currency !== undefined) {
    input.currency = dto.currency.trim().toUpperCase();
  }

  if (dto.status !== undefined) {
    input.status = dto.status;
  }

  return input;
}

export function toListOrdersQuery(dto: ListOrdersQueryDto): ListOrdersQuery {
  const query: ListOrdersQuery = {};

  if (dto.limit !== undefined) {
    query.limit = dto.limit;
  }

  if (dto.cursor !== undefined) {
    query.cursor = dto.cursor;
  }

  return query;
}

export function toDeleteOrderQuery(dto: DeleteOrderQueryDto): DeleteOrderQuery {
  const query: DeleteOrderQuery = {};

  if (dto.version !== undefined) {
    query.version = dto.version;
  }

  return query;
}

// === ARCHIVO: api/src/orders/interfaces/http/orders.controller.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

import { OrdersCommandService } from '../../application/orders-command.service';
import { OrdersQueryService } from '../../application/orders-query.service';
import {
  ListOrdersQuery,
  Order,
  OrderPage,
  UpdateOrderInput,
} from '../../domain/order';
import {
  CreateOrderRequestDto,
  DeleteOrderQueryDto,
  ListOrdersQueryDto,
  OrderIdParamDto,
  UpdateOrderRequestDto,
  toDeleteOrderQuery,
  toListOrdersQuery,
  toUpdateOrderInput,
} from './orders.requests';

type AsyncOperation = (...args: unknown[]) => Promise<unknown>;

/**
 * Resuelve una operación de la fachada de aplicación por su nombre de contrato,
 * manteniendo la capa HTTP desacoplada de la superficie exacta del servicio.
 */
function resolveOperation(
  target: object,
  names: readonly string[],
): AsyncOperation | undefined {
  const record = target as unknown as Record<string, unknown>;

  for (const name of names) {
    const candidate = record[name];

    if (typeof candidate === 'function') {
      return (candidate as AsyncOperation).bind(target);
    }
  }

  return undefined;
}

function requireOperation(
  target: object,
  names: readonly string[],
): AsyncOperation {
  const operation = resolveOperation(target, names);

  if (!operation) {
    throw new Error(
      `The orders application facade does not expose any of: ${names.join(', ')}.`,
    );
  }

  return operation;
}

/**
 * Controlador HTTP de órdenes: traduce verbos y parámetros a casos de uso.
 * La persistencia y las reglas viven en los servicios de aplicación.
 */
@Controller('orders')
@UsePipes(
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: false,
  }),
)
export class OrdersController {
  constructor(
    private readonly commands: OrdersCommandService,
    private readonly queries: OrdersQueryService,
  ) {}

  @Get()
  async listOrders(@Query() query: ListOrdersQueryDto): Promise<OrderPage> {
    throw new Error('TODO(reto): listOrders');
  }

  @Get(':orderId')
  async getOrder(@Param() params: OrderIdParamDto): Promise<Order> {
    throw new Error('TODO(reto): getOrder');
  }

  @Patch(':orderId')
  async updateOrder(
    @Param() params: OrderIdParamDto,
    @Body() body: UpdateOrderRequestDto,
  ): Promise<Order> {
    throw new Error('TODO(reto): updateOrder');
  }

  @Delete(':orderId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteOrder(
    @Param() params: OrderIdParamDto,
    @Query() query: DeleteOrderQueryDto,
  ): Promise<void> {
    const deleteQuery = toDeleteOrderQuery(query);
    const remove = requireOperation(this.commands, [
      'deleteOrder',
      'delete',
      'remove',
    ]);

    if (remove.length >= 2) {
      await remove(params.orderId, deleteQuery.version);
      return;
    }

    await remove(params.orderId, deleteQuery);
  }
}

export type OrdersControllerQuery = ListOrdersQuery;

// === ARCHIVO: api/src/orders/interfaces/http/health.controller.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Controller, Get, Inject } from '@nestjs/common';

import * as ordersTableReadinessPortModule from '../../application/ports/orders-table-readiness.port';
import { OrdersTableReadinessPort } from '../../application/ports/orders-table-readiness.port';
import {
  TableReadiness,
  createUnknownTableReadiness,
} from '../../domain/table-readiness';

/**
 * Resuelve una sola vez el token de readiness exportado por el módulo de puertos,
 * manteniendo la capa HTTP desacoplada del alias concreto del token.
 */
function resolveOrdersTableReadinessToken(): string | symbol {
  const portModule = ordersTableReadinessPortModule as unknown as Record<
    string,
    unknown
  >;
  const candidate =
    portModule.ORDERS_TABLE_READINESS_PORT ??
    portModule.ORDERS_TABLE_READINESS ??
    portModule.ORDERS_TABLE_READINESS_TOKEN;

  if (typeof candidate === 'symbol' || typeof candidate === 'string') {
    return candidate;
  }

  return Symbol.for('ORDERS_TABLE_READINESS');
}

export const ORDERS_TABLE_READINESS_HTTP_TOKEN =
  resolveOrdersTableReadinessToken();

function sanitizeText(value: unknown, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized = value.trim();

  return normalized.length === 0 ? fallback : normalized.slice(0, 300);
}

/**
 * Capa HTTP de salud: expone el estado de la tabla de órdenes.
 * La lógica de comprobación vive en el puerto inyectado; aquí solo se consume.
 */
@Controller('health')
export class HealthController {
  constructor(
    @Inject(ORDERS_TABLE_READINESS_HTTP_TOKEN)
    private readonly readinessPort: OrdersTableReadinessPort,
  ) {}

  @Get('ready')
  async checkOrdersTableReadiness(): Promise<TableReadiness> {
    try {
      const readiness = await this.readTableReadiness();

      return {
        ready: readiness.ready === true,
        tableName: sanitizeText(readiness.tableName, 'unknown'),
        status: sanitizeText(readiness.status, 'UNKNOWN'),
        message: sanitizeText(
          readiness.message,
          'Orders table readiness is unavailable.',
        ),
      };
    } catch {
      return createUnknownTableReadiness(
        'unknown',
        'Orders table readiness could not be determined at this time.',
      );
    }
  }

  private async readTableReadiness(): Promise<TableReadiness> {
    throw new Error('TODO(reto): readTableReadiness');
  }
}

// === ARCHIVO: api/src/orders/application/ports/identity-and-time.ports.ts ===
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

// === ARCHIVO: api/src/orders/infrastructure/adapters/uuid-order-id-generator.ts ===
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

// === ARCHIVO: api/src/orders/infrastructure/adapters/system-clock.ts ===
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

// === ARCHIVO: api/src/main.ts ===
import 'reflect-metadata';

import {
  BadRequestException,
  Logger,
  ValidationPipe,
  ValidationError,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';

const DEFAULT_PORT = 3000;
const HTTP_HOST = '0.0.0.0';

function readPort(rawValue: string | undefined): number {
  if (rawValue === undefined || rawValue.trim().length === 0) {
    return DEFAULT_PORT;
  }

  const port = Number(rawValue);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT value: ' + rawValue);
  }

  return port;
}

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): string[] {
  const details: string[] = [];

  for (const error of errors) {
    const propertyPath =
      parentPath.length > 0
        ? parentPath + '.' + error.property
        : error.property;

    for (const message of Object.values(error.constraints ?? {})) {
      details.push(propertyPath + ': ' + message);
    }

    if (error.children !== undefined && error.children.length > 0) {
      details.push(...flattenValidationErrors(error.children, propertyPath));
    }
  }

  return details;
}

function createValidationException(
  errors: ValidationError[],
): BadRequestException {
  return new BadRequestException({
    statusCode: 400,
    code: 'VALIDATION_ERROR',
    message: 'The request payload is invalid.',
    details: flattenValidationErrors(errors),
  });
}

export async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: createValidationException,
    }),
  );

  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.enableShutdownHooks();

  const port = readPort(process.env.PORT);

  await app.listen(port, HTTP_HOST);

  Logger.log(
    'Orders API listening on http://localhost:' + port,
    'Bootstrap',
  );
}

if (require.main === module) {
  void bootstrap().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;

    Logger.error(
      'Orders API failed to start: ' + message,
      stack,
      'Bootstrap',
    );
    process.exit(1);
  });
}

// === ARCHIVO: api/src/app.module.ts ===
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

// === ARCHIVO: api/src/orders/orders.module.ts ===
import { Module, Provider } from '@nestjs/common';

import { OrdersCommandService } from './application/orders-command.service';
import { OrdersQueryService } from './application/orders-query.service';
import { ORDER_CREATOR } from './application/ports/order-creator.port';
import { ORDER_READER } from './application/ports/order-reader.port';
import { ORDER_UPDATER_PORT } from './application/ports/order-updater.port';
import { ORDER_DELETER_PORT } from './application/ports/order-deleter.port';
import { ORDERS_TABLE_READINESS_PORT } from './application/ports/orders-table-readiness.port';
import { ORDER_ID_GENERATOR, CLOCK } from './application/ports/identity-and-time.ports';
import { OrdersTableConfig, loadOrdersTableConfig } from './infrastructure/config/orders-table.config';
import { SystemClock } from './infrastructure/adapters/system-clock';
import { UuidOrderIdGenerator } from './infrastructure/adapters/uuid-order-id-generator';
import { DynamoOrderCreator } from './infrastructure/persistence/dynamo-order-creator';
import { DynamoOrderDeleter } from './infrastructure/persistence/dynamo-order-deleter';
import { DynamoOrderReader } from './infrastructure/persistence/dynamo-order-reader';
import { DynamoOrderUpdater } from './infrastructure/persistence/dynamo-order-updater';
import { DYNAMODB_DOCUMENT_CLIENT } from './infrastructure/persistence/dynamodb-client.provider';
import { DynamoDbClient, OrdersTableGateway } from './infrastructure/persistence/orders-table.gateway';
import { HealthController } from './interfaces/http/health.controller';
import { OrdersController } from './interfaces/http/orders.controller';

// Tokens propios del módulo: configuración y cliente de DynamoDB inyectables por símbolo.
export const ORDERS_TABLE_CONFIG_TOKEN = Symbol.for('ORDERS_TABLE_CONFIG');
export const ORDERS_DYNAMODB_CLIENT_TOKEN = Symbol.for('ORDERS_DYNAMODB_CLIENT');

// La configuración se lee de variables de entorno del servidor en el arranque.
const ordersTableConfigProvider: Provider = {
  provide: ORDERS_TABLE_CONFIG_TOKEN,
  useFactory: (): OrdersTableConfig => loadOrdersTableConfig(),
};

const dynamoDbClientProvider: Provider = {
  provide: ORDERS_DYNAMODB_CLIENT_TOKEN,
  useExisting: DYNAMODB_DOCUMENT_CLIENT as any,
};

// Identificadores y reloj: el dominio pide los puertos, el sistema los implementa.
const identityAndTimeProviders: Provider[] = [
  { provide: UuidOrderIdGenerator, useClass: UuidOrderIdGenerator },
  { provide: SystemClock, useClass: SystemClock },
  { provide: ORDER_ID_GENERATOR as any, useExisting: UuidOrderIdGenerator },
  { provide: CLOCK as any, useExisting: SystemClock },
];

// Adaptadores de persistencia DynamoDB; cada uno recibe el cliente y la configuración.
const persistenceProviders: Provider[] = [
  {
    provide: DynamoOrderCreator,
    useFactory: (
      client: DynamoDbClient,
      config: OrdersTableConfig,
      ids: UuidOrderIdGenerator,
      clock: SystemClock,
    ): DynamoOrderCreator => new DynamoOrderCreator(client, config, ids, clock),
    inject: [
      ORDERS_DYNAMODB_CLIENT_TOKEN,
      ORDERS_TABLE_CONFIG_TOKEN,
      UuidOrderIdGenerator,
      SystemClock,
    ],
  },
  {
    provide: DynamoOrderReader,
    useFactory: (client: DynamoDbClient, config: OrdersTableConfig): DynamoOrderReader =>
      new DynamoOrderReader(client, config),
    inject: [ORDERS_DYNAMODB_CLIENT_TOKEN, ORDERS_TABLE_CONFIG_TOKEN],
  },
  {
    provide: DynamoOrderUpdater,
    useFactory: (
      client: DynamoDbClient,
      config: OrdersTableConfig,
      clock: SystemClock,
    ): DynamoOrderUpdater => new DynamoOrderUpdater(client, config, clock),
    inject: [ORDERS_DYNAMODB_CLIENT_TOKEN, ORDERS_TABLE_CONFIG_TOKEN, SystemClock],
  },
  {
    provide: DynamoOrderDeleter,
    useFactory: (client: DynamoDbClient, config: OrdersTableConfig): DynamoOrderDeleter =>
      new DynamoOrderDeleter(client, config),
    inject: [ORDERS_DYNAMODB_CLIENT_TOKEN, ORDERS_TABLE_CONFIG_TOKEN],
  },
  {
    provide: OrdersTableGateway,
    useFactory: (client: DynamoDbClient, config: OrdersTableConfig): OrdersTableGateway =>
      new OrdersTableGateway(client, config),
    inject: [ORDERS_DYNAMODB_CLIENT_TOKEN, ORDERS_TABLE_CONFIG_TOKEN],
  },
];

// Cada puerto de aplicación se resuelve al adaptador concreto ya registrado.
const applicationPortProviders: Provider[] = [
  { provide: ORDER_CREATOR as any, useExisting: DynamoOrderCreator },
  { provide: ORDER_READER as any, useExisting: DynamoOrderReader },
  { provide: ORDER_UPDATER_PORT as any, useExisting: DynamoOrderUpdater },
  { provide: ORDER_DELETER_PORT as any, useExisting: DynamoOrderDeleter },
];

// La lectura de disponibilidad de la tabla la responde el gateway de persistencia.
const readinessProviders: Provider[] = [
  { provide: ORDERS_TABLE_READINESS_PORT as any, useExisting: OrdersTableGateway },
];

/**
 * Módulo de órdenes: la capa de dominio define los puertos, la infraestructura
 * DynamoDB los implementa y los controladores solo conocen los contratos.
 */
@Module({
  controllers: [OrdersController, HealthController],
  providers: [
    dynamoDbClientProvider,
    ordersTableConfigProvider,
    ...identityAndTimeProviders,
    ...persistenceProviders,
    ...applicationPortProviders,
    ...readinessProviders,
    OrdersCommandService,
    OrdersQueryService,
  ],
  exports: [OrdersCommandService, OrdersQueryService],
})
export class OrdersModule {}

// === ARCHIVO: api/src/orders/application/orders-command.service.ts ===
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

// === ARCHIVO: api/src/orders/application/orders-query.service.ts ===
import { Inject, Injectable } from '@nestjs/common';

import { OrderReaderPort } from './ports/order-reader.port';
import { ListOrdersQuery, Order, OrderPage } from '../domain/order';
import {
  InvalidOrderError,
  OrderNotFoundError,
  OrderPersistenceError,
} from '../domain/order-errors';

const ORDER_READER_TOKEN = Symbol.for('ORDER_READER');

const MAX_ORDER_ID_LENGTH = 128;
const MAX_PAGE_LIMIT = 100;

/**
 * Capacidad de paginación que exponen los adaptadores de lectura. El puerto
 * declara la búsqueda por identificador; el listado se resuelve de forma
 * estructural para no acoplar la aplicación a un adaptador concreto.
 */
interface PaginatedOrderReader {
  list(query: ListOrdersQuery): Promise<OrderPage>;
}

/**
 * Implementa las consultas de órdenes. La ausencia de una orden solicitada se
 * traduce al error de aplicación estable; una página sin resultados es una
 * respuesta válida y no un error.
 */
@Injectable()
export class OrdersQueryService {
  constructor(
    @Inject(ORDER_READER_TOKEN)
    private readonly orderReader: OrderReaderPort,
  ) {}

  async getOrder(orderId: string): Promise<Order> {
    const normalizedOrderId = this.requireOrderId(orderId);
    const order = await this.orderReader.findById(normalizedOrderId);

    if (!order) {
      throw new OrderNotFoundError(normalizedOrderId);
    }

    return order;
  }

  async listOrders(query: ListOrdersQuery = {}): Promise<OrderPage> {
    const normalizedQuery = this.normalizeQuery(query);
    const reader = this.requirePaginatedReader();
    const page = await reader.list(normalizedQuery);

    if (!page || !Array.isArray(page.items)) {
      return { items: [] };
    }

    return page.nextCursor
      ? { items: page.items, nextCursor: page.nextCursor }
      : { items: page.items };
  }

  private requirePaginatedReader(): PaginatedOrderReader {
    const candidate = this.orderReader as OrderReaderPort &
      Partial<PaginatedOrderReader>;

    if (typeof candidate.list !== 'function') {
      throw new OrderPersistenceError(
        'The configured order reader does not support paginated queries.',
      );
    }

    return candidate as PaginatedOrderReader;
  }

  private normalizeQuery(query: ListOrdersQuery): ListOrdersQuery {
    if (!query || typeof query !== 'object') {
      return {};
    }

    const normalized: ListOrdersQuery = {};

    if (query.limit !== undefined && query.limit !== null) {
      if (
        typeof query.limit !== 'number' ||
        !Number.isInteger(query.limit) ||
        query.limit < 1
      ) {
        throw new InvalidOrderError(
          'The limit must be a positive integer.',
        );
      }

      normalized.limit = Math.min(query.limit, MAX_PAGE_LIMIT);
    }

    if (query.cursor !== undefined && query.cursor !== null) {
      if (
        typeof query.cursor !== 'string' ||
        query.cursor.trim().length === 0
      ) {
        throw new InvalidOrderError(
          'The cursor must be a non-empty string when provided.',
        );
      }

      normalized.cursor = query.cursor.trim();
    }

    return normalized;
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
}

// === ARCHIVO: client/src/main.tsx ===
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz para montar la aplicación.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// === ARCHIVO: client/package.json ===
{
  "name": "reto-react",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc --noEmit && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "@types/node": "26.6.12",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "vitest": "4.0.18",
    "zod": "4.6.7"
  },
  "devDependencies": {
    "@types/react": "18.3.31",
    "@types/react-dom": "18.3.7",
    "@vitejs/plugin-react": "4.7.0",
    "typescript": "5.7.3",
    "vite": "5.4.21"
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": [
      "ES2020",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "strictPropertyInitialization": false,
    "noEmit": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "useDefineForClassFields": true,
    "types": [
      "vite/client"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "src/**/*.test.ts",
    "src/**/*.test.tsx",
    "src/**/*.spec.ts",
    "src/**/*.spec.tsx"
  ]
}

// === ARCHIVO: client/vite.config.ts ===
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()] });

// === ARCHIVO: client/index.html ===
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reto</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

// === ARCHIVO: client/src/vite-env.d.ts ===
/// <reference types="vite/client" />

// === ARCHIVO: client/src/app/runtime-config.ts ===
export interface HttpRuntimeConfig {
  readonly baseUrl: string;
  readonly ordersPath: string;
  readonly readinessPath: string;
  readonly timeoutMs: number;
  readonly defaultHeaders: Readonly<Record<string, string>>;
}

export type HttpQueryValue = string | number | boolean | null | undefined;

const DEFAULT_BASE_URL = 'http://localhost:3000';
const DEFAULT_TIMEOUT_MS = 10_000;
const MIN_TIMEOUT_MS = 1_000;
const MAX_TIMEOUT_MS = 60_000;

function readEnvironment(): Record<string, string | undefined> {
  const meta = import.meta as ImportMeta & {
    readonly env?: Record<string, string | undefined>;
  };
  return meta.env ?? {};
}

export function normalizeBaseUrl(rawValue: string | undefined): string {
  const candidate = (rawValue ?? '').trim() || DEFAULT_BASE_URL;

  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return DEFAULT_BASE_URL;
    }
    const path = url.pathname === '/' ? '' : url.pathname.replace(/\/+$/, '');
    return `${url.origin}${path}`;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

export function normalizeTimeout(rawValue: string | undefined): number {
  const parsed = Number.parseInt((rawValue ?? '').trim(), 10);
  if (!Number.isFinite(parsed)) {
    return DEFAULT_TIMEOUT_MS;
  }
  return Math.min(MAX_TIMEOUT_MS, Math.max(MIN_TIMEOUT_MS, parsed));
}

export function loadRuntimeConfig(): HttpRuntimeConfig {
  const environment = readEnvironment();

  return {
    baseUrl: normalizeBaseUrl(environment.VITE_API_BASE_URL),
    ordersPath: '/orders',
    readinessPath: '/health/ready',
    timeoutMs: DEFAULT_TIMEOUT_MS,
    defaultHeaders: {
      Accept: 'application/json',
    },
  };
}

export function resolveApiUrl(baseUrl: string, path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizeBaseUrl(baseUrl)}${normalizedPath}`;
}

export function withQueryString(
  url: string,
  query: Readonly<Record<string, HttpQueryValue>>,
): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    search.append(key, String(value));
  }

  const serialized = search.toString();
  if (serialized.length === 0) {
    return url;
  }

  return `${url}${url.includes('?') ? '&' : '?'}${serialized}`;
}

// === ARCHIVO: client/src/features/orders/model/order.ts ===
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderItemInput {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  currency: string;
  totalAmount: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  customerId: string;
  items: OrderItemInput[];
  currency: string;
}

export interface UpdateOrderInput {
  expectedVersion: number;
  customerId?: string;
  items?: OrderItemInput[];
  currency?: string;
  status?: 'CONFIRMED' | 'CANCELLED';
}

export interface ListOrdersQuery {
  limit?: number;
  cursor?: string;
}

export interface DeleteOrderQuery {
  version?: number;
}

export interface OrderPage {
  items: Order[];
  nextCursor?: string;
}

export interface TableReadiness {
  ready: boolean;
  tableName: string;
  status: string;
  message: string;
}

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
];

export const DEFAULT_CURRENCY = 'USD';

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotal(items: readonly OrderItemInput[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );
  return roundMoney(total);
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOrderItem(value: unknown): value is OrderItem {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.productId === 'string' &&
    typeof value.productName === 'string' &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    typeof value.unitPrice === 'number' &&
    Number.isFinite(value.unitPrice)
  );
}

export function isOrder(value: unknown): value is Order {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.customerId === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(isOrderItem) &&
    isOrderStatus(value.status) &&
    typeof value.currency === 'string' &&
    typeof value.totalAmount === 'number' &&
    Number.isFinite(value.totalAmount) &&
    typeof value.version === 'number' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export function isOrderPage(value: unknown): value is OrderPage {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    return false;
  }

  const hasValidCursor =
    value.nextCursor === undefined || typeof value.nextCursor === 'string';

  return value.items.every(isOrder) && hasValidCursor;
}

export function isTableReadiness(value: unknown): value is TableReadiness {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.ready === 'boolean' &&
    typeof value.tableName === 'string' &&
    typeof value.status === 'string' &&
    typeof value.message === 'string'
  );
}

// === ARCHIVO: client/src/features/orders/model/order-validation.ts ===
import { z } from 'zod';
import { DEFAULT_CURRENCY } from './order';
import type {
  CreateOrderInput,
  OrderItemInput,
  UpdateOrderInput,
} from './order';

export interface OrderItemFormValue {
  productId: string;
  productName: string;
  quantity: string;
  unitPrice: string;
}

export interface OrderFormValues {
  customerId: string;
  currency: string;
  items: OrderItemFormValue[];
}

export interface OrderItemFormErrors {
  productId?: string;
  productName?: string;
  quantity?: string;
  unitPrice?: string;
}

export interface OrderFormErrors {
  customerId?: string;
  currency?: string;
  items?: string;
  itemErrors: OrderItemFormErrors[];
}

export interface ValidOrderForm {
  customerId: string;
  currency: string;
  items: OrderItemInput[];
}

export type OrderFormValidationResult =
  | { success: true; data: ValidOrderForm }
  | { success: false; errors: OrderFormErrors };

interface ValidationIssue {
  readonly path: readonly unknown[];
  readonly message: string;
  readonly code?: string;
}

const orderItemDraftSchema = z.object({
  productId: z
    .string()
    .trim()
    .min(1, 'El identificador del producto es obligatorio.')
    .max(64, 'El identificador del producto es demasiado largo.'),
  productName: z
    .string()
    .trim()
    .min(1, 'El nombre del producto es obligatorio.')
    .max(160, 'El nombre del producto es demasiado largo.'),
  quantity: z
    .number()
    .refine(Number.isFinite, 'La cantidad debe ser un número válido.')
    .refine(Number.isInteger, 'La cantidad debe ser un número entero.')
    .refine((value) => value > 0, 'La cantidad debe ser mayor que cero.'),
  unitPrice: z
    .number()
    .refine(Number.isFinite, 'El precio unitario debe ser un número válido.')
    .refine(
      (value) => value >= 0,
      'El precio unitario no puede ser negativo.',
    ),
});

const orderDraftSchema = z.object({
  customerId: z
    .string()
    .trim()
    .min(1, 'El identificador del cliente es obligatorio.')
    .max(80, 'El identificador del cliente es demasiado largo.'),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'La moneda debe tener tres letras ISO.')
    .transform((value) => value.toUpperCase()),
  items: z
    .array(orderItemDraftSchema)
    .min(1, 'Agrega al menos un ítem a la orden.'),
});

export class OrderFormValidationError extends Error {
  readonly errors: OrderFormErrors;

  constructor(errors: OrderFormErrors) {
    super('El formulario de la orden contiene datos inválidos.');
    this.name = 'OrderFormValidationError';
    this.errors = errors;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function createEmptyOrderItemFormValue(): OrderItemFormValue {
  return {
    productId: '',
    productName: '',
    quantity: '1',
    unitPrice: '0',
  };
}

export function createEmptyOrderForm(
  currency: string = DEFAULT_CURRENCY,
): OrderFormValues {
  return {
    customerId: '',
    currency,
    items: [createEmptyOrderItemFormValue()],
  };
}

function parseNumericInput(rawValue: string): number {
  const normalized = rawValue.trim().replace(',', '.');
  if (normalized.length === 0) {
    return Number.NaN;
  }
  return Number(normalized);
}

function fallbackItemMessage(field: string): string | undefined {
  if (field === 'quantity') {
    return 'La cantidad debe ser un número entero mayor que cero.';
  }
  if (field === 'unitPrice') {
    return 'El precio unitario debe ser un número mayor o igual que cero.';
  }
  return undefined;
}

function mapIssues(
  issues: readonly ValidationIssue[],
  itemCount: number,
): OrderFormErrors {
  const errors: OrderFormErrors = {
    itemErrors: Array.from({ length: itemCount }, () => ({})),
  };

  for (const issue of issues) {
    const [root, index, field] = issue.path;

    if (root === 'customerId') {
      errors.customerId = errors.customerId ?? issue.message;
      continue;
    }

    if (root === 'currency') {
      errors.currency = errors.currency ?? issue.message;
      continue;
    }

    if (root === 'items' && typeof index !== 'number') {
      errors.items = errors.items ?? issue.message;
      continue;
    }

    if (
      root === 'items' &&
      typeof index === 'number' &&
      typeof field === 'string' &&
      errors.itemErrors[index]
    ) {
      const itemErrors = errors.itemErrors[index];
      const key = field as keyof OrderItemFormErrors;
      const message =
        issue.code === 'invalid_type'
          ? (fallbackItemMessage(field) ?? issue.message)
          : issue.message;
      itemErrors[key] = itemErrors[key] ?? message;
    }
  }

  return errors;
}

export function parseOrderForm(
  values: OrderFormValues,
): OrderFormValidationResult {
  const draft = {
    customerId: values.customerId,
    currency: values.currency,
    items: values.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: parseNumericInput(item.quantity),
      unitPrice: parseNumericInput(item.unitPrice),
    })),
  };

  const result = orderDraftSchema.safeParse(draft);

  if (!result.success) {
    return {
      success: false,
      errors: mapIssues(result.error.issues, values.items.length),
    };
  }

  return {
    success: true,
    data: {
      customerId: result.data.customerId,
      currency: result.data.currency,
      items: result.data.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    },
  };
}

/**
 * Valida el borrador y devuelve la orden lista para enviar.
 * Si hay errores lanza OrderFormValidationError con el detalle por campo.
 */
export function validateOrderInput(values: OrderFormValues): ValidOrderForm {
  const result = parseOrderForm(values);
  if (!result.success) {
    throw new OrderFormValidationError(result.errors);
  }
  return result.data;
}

export function validateOrderForm(values: OrderFormValues): OrderFormErrors {
  const result = parseOrderForm(values);
  return result.success ? { itemErrors: [] } : result.errors;
}

export function hasOrderFormErrors(errors: OrderFormErrors): boolean {
  if (errors.customerId || errors.currency || errors.items) {
    return true;
  }
  return errors.itemErrors.some((itemErrors) =>
    Object.values(itemErrors).some(Boolean),
  );
}

export function buildCreateOrderInput(
  values: OrderFormValues,
): CreateOrderInput {
  const result = parseOrderForm(values);
  if (!result.success) {
    throw new OrderFormValidationError(result.errors);
  }

  return {
    customerId: result.data.customerId,
    currency: result.data.currency,
    items: result.data.items,
  };
}

export function buildUpdateOrderInput(
  values: OrderFormValues,
  expectedVersion: number,
  status?: UpdateOrderInput['status'],
): UpdateOrderInput {
  const input = buildCreateOrderInput(values);

  return {
    expectedVersion,
    customerId: input.customerId,
    currency: input.currency,
    items: input.items,
    ...(status ? { status } : {}),
  };
}

// === ARCHIVO: client/src/features/orders/ports/orders-api.ts ===
import type {
  CreateOrderInput,
  DeleteOrderQuery,
  ListOrdersQuery,
  Order,
  OrderPage,
  TableReadiness,
  UpdateOrderInput,
} from '../model/order';

export interface OrdersApi {
  checkOrdersTableReadiness(): Promise<TableReadiness>;
  createOrder(input: CreateOrderInput): Promise<Order>;
  listOrders(query?: ListOrdersQuery): Promise<OrderPage>;
  getOrder(orderId: string): Promise<Order>;
  updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order>;
  deleteOrder(orderId: string, query?: DeleteOrderQuery): Promise<void>;
}

export interface OrdersApiRequestBody {
  createOrder: CreateOrderInput;
  updateOrder: UpdateOrderInput;
}

export interface OrdersApiResponseBody {
  createOrder: Order;
  listOrders: OrderPage;
  getOrder: Order;
  updateOrder: Order;
  deleteOrder: undefined;
  checkOrdersTableReadiness: TableReadiness;
}

export interface OrdersApiRequestQuery {
  listOrders: ListOrdersQuery;
  deleteOrder: DeleteOrderQuery;
}

export const ORDERS_API_OPERATIONS = {
  checkOrdersTableReadiness: { method: 'GET', path: '/health/ready' },
  createOrder: { method: 'POST', path: '/orders' },
  listOrders: { method: 'GET', path: '/orders' },
  getOrder: { method: 'GET', path: '/orders/{orderId}' },
  updateOrder: { method: 'PATCH', path: '/orders/{orderId}' },
  deleteOrder: { method: 'DELETE', path: '/orders/{orderId}' },
} as const;

// === ARCHIVO: client/src/services/orders/api-error.ts ===
export interface ApiError {
  statusCode: number;
  code: string;
  message: string;
  details?: string[];
}

export interface ApiErrorFallback {
  statusCode: number;
  message: string;
  code?: string;
}

export class ApiHttpError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details: readonly string[];
  readonly cause?: unknown;

  constructor(payload: ApiError, cause?: unknown) {
    super(payload.message);
    this.name = 'ApiHttpError';
    this.statusCode = payload.statusCode;
    this.code = payload.code;
    this.details = payload.details ? [...payload.details] : [];
    this.cause = cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  get isConflict(): boolean {
    return this.statusCode === 409;
  }

  get isNotFound(): boolean {
    return this.statusCode === 404;
  }

  get isNetworkError(): boolean {
    return this.statusCode === 0;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isApiErrorPayload(value: unknown): value is ApiError {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidDetails =
    value.details === undefined ||
    (Array.isArray(value.details) &&
      value.details.every((detail) => typeof detail === 'string'));

  return (
    typeof value.statusCode === 'number' &&
    typeof value.code === 'string' &&
    typeof value.message === 'string' &&
    hasValidDetails
  );
}

export function toApiHttpError(
  payload: unknown,
  fallback: ApiErrorFallback,
): ApiHttpError {
  if (isApiErrorPayload(payload)) {
    return new ApiHttpError(payload);
  }

  return new ApiHttpError({
    statusCode: fallback.statusCode,
    code: fallback.code ?? `HTTP_${fallback.statusCode}`,
    message: fallback.message,
  });
}

export function normalizeHttpError(error: unknown): ApiHttpError {
  if (error instanceof ApiHttpError) {
    return error;
  }

  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return new ApiHttpError(
        {
          statusCode: 0,
          code: 'REQUEST_TIMEOUT',
          message:
            'La solicitud tardó demasiado en responder. Intenta de nuevo.',
        },
        error,
      );
    }

    if (error instanceof TypeError) {
      return new ApiHttpError(
        {
          statusCode: 0,
          code: 'NETWORK_ERROR',
          message:
            'No fue posible conectar con el servicio de órdenes. Verifica tu conexión.',
        },
        error,
      );
    }

    return new ApiHttpError(
      {
        statusCode: 0,
        code: 'UNEXPECTED_ERROR',
        message:
          error.message.length > 0
            ? error.message
            : 'Ocurrió un error inesperado al procesar la solicitud.',
      },
      error,
    );
  }

  return new ApiHttpError({
    statusCode: 0,
    code: 'UNKNOWN_ERROR',
    message: 'Ocurrió un error desconocido al procesar la solicitud.',
  });
}

// === ARCHIVO: client/src/services/orders/http-orders-api.ts ===
import { loadRuntimeConfig, resolveApiUrl, withQueryString } from '../../app/runtime-config';
import type { HttpQueryValue, HttpRuntimeConfig } from '../../app/runtime-config';
import {
  isOrder,
  isOrderPage,
  isTableReadiness,
} from '../../features/orders/model/order';
import type {
  CreateOrderInput,
  DeleteOrderQuery,
  ListOrdersQuery,
  Order,
  OrderPage,
  TableReadiness,
  UpdateOrderInput,
} from '../../features/orders/model/order';
import type { OrdersApi } from '../../features/orders/ports/orders-api';
import {
  ApiHttpError,
  normalizeHttpError,
  toApiHttpError,
} from './api-error';

interface RequestOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  query?: Readonly<Record<string, HttpQueryValue>>;
  body?: unknown;
}

type JsonParseResult =
  | { success: true; value: unknown }
  | { success: false };

function parseJson(rawBody: string): JsonParseResult {
  if (rawBody.trim().length === 0) {
    return { success: true, value: undefined };
  }

  try {
    return { success: true, value: JSON.parse(rawBody) as unknown };
  } catch {
    return { success: false };
  }
}

function invalidResponse(resource: string): ApiHttpError {
  return new ApiHttpError({
    statusCode: 0,
    code: 'INVALID_RESPONSE',
    message: `El servicio devolvió una respuesta inválida para ${resource}.`,
  });
}

function ensureOrderId(orderId: string): string {
  const normalized = orderId.trim();
  if (normalized.length === 0) {
    throw new ApiHttpError({
      statusCode: 0,
      code: 'INVALID_ORDER_ID',
      message: 'El identificador de la orden es obligatorio.',
    });
  }
  return normalized;
}

export class HttpOrdersApi implements OrdersApi {
  private readonly config: HttpRuntimeConfig;

  constructor(config: HttpRuntimeConfig = loadRuntimeConfig()) {
    this.config = config;
  }

  async checkOrdersTableReadiness(): Promise<TableReadiness> {
    return this.request(
      { method: 'GET', path: this.config.readinessPath },
      (payload) => {
        if (!isTableReadiness(payload)) {
          throw invalidResponse('la disponibilidad de la tabla');
        }
        return payload;
      },
    );
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    return this.request(
      {
        method: 'POST',
        path: this.config.ordersPath,
        body: input,
      },
      (payload) => this.parseOrder(payload, 'la creación de la orden'),
    );
  }

  async listOrders(query: ListOrdersQuery = {}): Promise<OrderPage> {
    return this.request(
      {
        method: 'GET',
        path: this.config.ordersPath,
        query: { limit: query.limit, cursor: query.cursor },
      },
      (payload) => {
        if (!isOrderPage(payload)) {
          throw invalidResponse('el listado de órdenes');
        }
        return payload;
      },
    );
  }

  async getOrder(orderId: string): Promise<Order> {
    return this.request(
      { method: 'GET', path: this.orderPath(orderId) },
      (payload) => this.parseOrder(payload, 'la consulta de la orden'),
    );
  }

  async updateOrder(
    orderId: string,
    input: UpdateOrderInput,
  ): Promise<Order> {
    return this.request(
      {
        method: 'PATCH',
        path: this.orderPath(orderId),
        body: input,
      },
      (payload) => this.parseOrder(payload, 'la actualización de la orden'),
    );
  }

  async deleteOrder(
    orderId: string,
    query: DeleteOrderQuery = {},
  ): Promise<void> {
    await this.request(
      {
        method: 'DELETE',
        path: this.orderPath(orderId),
        query: { version: query.version },
      },
      () => undefined,
    );
  }

  private parseOrder(payload: unknown, resource: string): Order {
    if (!isOrder(payload)) {
      throw invalidResponse(resource);
    }
    return payload;
  }

  private orderPath(orderId: string): string {
    const basePath = this.config.ordersPath.replace(/\/+$/, '');
    return `${basePath}/${encodeURIComponent(ensureOrderId(orderId))}`;
  }

  private buildHeaders(hasBody: boolean): Record<string, string> {
    const headers: Record<string, string> = {
      ...this.config.defaultHeaders,
    };

    if (hasBody) {
      headers['Content-Type'] = 'application/json';
    }

    return headers;
  }

  private async request<T>(
    options: RequestOptions,
    parsePayload: (payload: unknown) => T,
  ): Promise<T> {
    const baseUrl = resolveApiUrl(this.config.baseUrl, options.path);
    const url = withQueryString(baseUrl, options.query ?? {});
    const hasBody = options.body !== undefined;
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      this.config.timeoutMs,
    );

    try {
      const response = await fetch(url, {
        method: options.method,
        headers: this.buildHeaders(hasBody),
        body: hasBody ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      if (response.status === 204) {
        return parsePayload(undefined);
      }

      const rawBody = await response.text();
      const parsedBody = parseJson(rawBody);

      if (!response.ok) {
        const payload = parsedBody.success ? parsedBody.value : undefined;
        throw toApiHttpError(payload, {
          statusCode: response.status,
          code:
            response.status === 409
              ? 'VERSION_CONFLICT'
              : `HTTP_${response.status}`,
          message:
            response.statusText.length > 0
              ? response.statusText
              : `La solicitud falló con estado ${response.status}.`,
        });
      }

      if (!parsedBody.success) {
        throw invalidResponse('la operación solicitada');
      }

      return parsePayload(parsedBody.value);
    } catch (error) {
      throw normalizeHttpError(error);
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

export function createHttpOrdersApi(
  config?: HttpRuntimeConfig,
): OrdersApi {
  return new HttpOrdersApi(config);
}

// === ARCHIVO: client/src/features/orders/hooks/use-create-order.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useRef, useState } from 'react';
import type { CreateOrderInput, Order } from '../model/order';
import type { OrdersApi } from '../ports/orders-api';

type UseCreateOrderResult = {
  values: CreateOrderInput;
  setValues(patch: Partial<CreateOrderInput>): void;
  submit(): Promise<void>;
  created: Order | null;
  isSubmitting: boolean;
  error: string | null;
};

function createEmptyDraft(): CreateOrderInput {
  return {
    customerId: '',
    items: [],
    currency: 'USD',
  };
}

function resolveErrorMessage(caught: unknown): string {
  if (caught instanceof Error && caught.message.trim().length > 0) {
    return caught.message;
  }

  if (typeof caught === 'string' && caught.trim().length > 0) {
    return caught;
  }

  if (typeof caught === 'object' && caught !== null && 'message' in caught) {
    const message = (caught as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return 'No se pudo crear la orden.';
}

export function useCreateOrder(api: OrdersApi): UseCreateOrderResult {
  throw new Error('TODO(reto): useCreateOrder');
}

// === ARCHIVO: client/src/features/orders/hooks/use-orders.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Order } from '../model/order';
import type { OrdersApi } from '../ports/orders-api';

type UseOrdersResult = {
  orders: Order[];
  selected: Order | null;
  isLoading: boolean;
  error: string | null;
  reload(): Promise<void>;
  select(orderId: string): Promise<void>;
};

function resolveErrorMessage(caught: unknown): string {
  if (caught instanceof Error && caught.message.trim().length > 0) {
    return caught.message;
  }

  if (typeof caught === 'string' && caught.trim().length > 0) {
    return caught;
  }

  if (typeof caught === 'object' && caught !== null && 'message' in caught) {
    const message = (caught as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return 'No se pudieron cargar las órdenes.';
}

export function useOrders(api: OrdersApi): UseOrdersResult {
  throw new Error('TODO(reto): useOrders');
}

// === ARCHIVO: client/src/features/orders/hooks/use-update-order.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useRef, useState } from 'react';
import type { Order, UpdateOrderInput } from '../model/order';
import type { OrdersApi } from '../ports/orders-api';

type UseUpdateOrderResult = {
  draft: UpdateOrderInput | null;
  beginEdit(order: Order): void;
  change(patch: UpdateOrderInput): void;
  save(): Promise<void>;
  isSaving: boolean;
  error: string | null;
};

function resolveErrorMessage(caught: unknown): string {
  if (caught instanceof Error && caught.message.trim().length > 0) {
    return caught.message;
  }

  if (typeof caught === 'string' && caught.trim().length > 0) {
    return caught;
  }

  if (typeof caught === 'object' && caught !== null && 'message' in caught) {
    const message = (caught as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return 'No se pudo actualizar la orden.';
}

function cloneDraft(draft: UpdateOrderInput): UpdateOrderInput {
  return {
    ...draft,
    items: draft.items?.map((item) => ({ ...item })),
  };
}

export function useUpdateOrder(api: OrdersApi): UseUpdateOrderResult {
  throw new Error('TODO(reto): useUpdateOrder');
}

// === ARCHIVO: client/src/features/orders/hooks/use-delete-order.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useRef, useState } from 'react';
import type { Order } from '../model/order';
import type { OrdersApi } from '../ports/orders-api';

type UseDeleteOrderResult = {
  remove(order: Order): Promise<void>;
  isDeleting: boolean;
  error: string | null;
};

function resolveErrorMessage(caught: unknown): string {
  if (caught instanceof Error && caught.message.trim().length > 0) {
    return caught.message;
  }

  if (typeof caught === 'string' && caught.trim().length > 0) {
    return caught;
  }

  if (typeof caught === 'object' && caught !== null && 'message' in caught) {
    const message = (caught as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return 'No se pudo eliminar la orden.';
}

export function useDeleteOrder(api: OrdersApi): UseDeleteOrderResult {
  throw new Error('TODO(reto): useDeleteOrder');
}

// === ARCHIVO: client/src/features/orders/components/OrderForm.tsx ===
import { Component } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import type {
  OrderFormErrors,
  OrderFormValues,
  OrderItemFormValue,
  ValidOrderForm,
} from '../model/order-validation';
import { parseOrderForm } from '../model/order-validation';

export interface OrderFormProps {
  mode: 'create' | 'edit';
  initialValues?: OrderFormValues;
  isSubmitting?: boolean;
  serverError?: string | null;
  onSubmit: (input: ValidOrderForm) => void | Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

interface OrderFormState {
  values: OrderFormValues;
  errors: OrderFormErrors | null;
}

/** Crea una fila vacía para que el formulario siempre tenga al menos un ítem editable. */
export function createEmptyOrderItem(): OrderItemFormValue {
  return { productId: '', productName: '', quantity: '1', unitPrice: '0' };
}

/** Estado inicial del formulario cuando no se edita una orden existente. */
export function createEmptyOrderFormValues(): OrderFormValues {
  return { customerId: '', currency: 'USD', items: [createEmptyOrderItem()] };
}

function cloneValues(values: OrderFormValues): OrderFormValues {
  return {
    customerId: values.customerId,
    currency: values.currency,
    items: values.items.map((item) => ({ ...item })),
  };
}

function resolveInitialValues(initialValues?: OrderFormValues): OrderFormValues {
  return initialValues ? cloneValues(initialValues) : createEmptyOrderFormValues();
}

function serializeInitialValues(initialValues?: OrderFormValues): string {
  return JSON.stringify(initialValues ?? null);
}

/**
 * Formulario presentacional de órdenes. Mantiene únicamente el borrador local
 * de edición, valida con Zod mediante parseOrderForm y delega el envío al
 * contenedor. No conoce HTTP ni el estado remoto de las órdenes.
 */
export class OrderForm extends Component<OrderFormProps, OrderFormState> {
  constructor(props: OrderFormProps) {
    super(props);
    this.state = {
      values: resolveInitialValues(props.initialValues),
      errors: null,
    };
  }

  componentDidUpdate(previousProps: OrderFormProps): void {
    if (
      serializeInitialValues(previousProps.initialValues) !==
      serializeInitialValues(this.props.initialValues)
    ) {
      this.setState({
        values: resolveInitialValues(this.props.initialValues),
        errors: null,
      });
    }
  }

  private updateItem = (
    index: number,
    patch: Partial<OrderItemFormValue>,
  ): void => {
    this.setState((current) => ({
      values: {
        ...current.values,
        items: current.values.items.map((item, itemIndex) =>
          itemIndex === index ? { ...item, ...patch } : item,
        ),
      },
    }));
  };

  private addItem = (): void => {
    this.setState((current) => ({
      values: {
        ...current.values,
        items: [...current.values.items, createEmptyOrderItem()],
      },
    }));
  };

  private removeItem = (index: number): void => {
    this.setState((current) => {
      if (current.values.items.length <= 1) {
        return null;
      }
      return {
        values: {
          ...current.values,
          items: current.values.items.filter(
            (_, itemIndex) => itemIndex !== index,
          ),
        },
      };
    });
  };

  private handleCustomerChange = (
    event: ChangeEvent<HTMLInputElement>,
  ): void => {
    const customerId = event.target.value;
    this.setState((current) => ({
      values: { ...current.values, customerId },
      errors: current.errors
        ? { ...current.errors, customerId: undefined }
        : current.errors,
    }));
  };

  private handleCurrencyChange = (
    event: ChangeEvent<HTMLInputElement>,
  ): void => {
    const currency = event.target.value.toUpperCase();
    this.setState((current) => ({
      values: { ...current.values, currency },
      errors: current.errors
        ? { ...current.errors, currency: undefined }
        : current.errors,
    }));
  };

  private handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const { isSubmitting = false, onSubmit } = this.props;
    if (isSubmitting) {
      return;
    }

    const result = parseOrderForm(this.state.values);
    if (!result.success) {
      this.setState({ errors: result.errors });
      return;
    }

    this.setState({ errors: null });
    await onSubmit(result.data);
  };

  render() {
    const {
      mode,
      isSubmitting = false,
      serverError = null,
      onCancel,
      submitLabel,
    } = this.props;
    const { values, errors } = this.state;
    const idPrefix = mode === 'create' ? 'create-order' : 'edit-order';
    const itemErrors = errors?.itemErrors ?? [];

    return (
      <form
        className="order-form"
        onSubmit={this.handleSubmit}
        noValidate
        aria-busy={isSubmitting}
      >
        <div className="order-form__feedback" aria-live="polite">
          {serverError ? (
            <p className="form-server-error" role="alert">
              {serverError}
            </p>
          ) : null}
          {errors ? (
            <p className="form-error-summary" role="alert">
              Revisa los campos marcados antes de continuar.
            </p>
          ) : null}
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor={`${idPrefix}-customer`}>
              Identificador del cliente
            </label>
            <input
              id={`${idPrefix}-customer`}
              name="customerId"
              type="text"
              value={values.customerId}
              onChange={this.handleCustomerChange}
              autoComplete="off"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors?.customerId)}
              aria-describedby={
                errors?.customerId ? `${idPrefix}-customer-error` : undefined
              }
            />
            {errors?.customerId ? (
              <p className="field-error" id={`${idPrefix}-customer-error`}>
                {errors.customerId}
              </p>
            ) : null}
          </div>

          <div className="form-field">
            <label htmlFor={`${idPrefix}-currency`}>Moneda</label>
            <input
              id={`${idPrefix}-currency`}
              name="currency"
              type="text"
              value={values.currency}
              onChange={this.handleCurrencyChange}
              maxLength={3}
              placeholder="USD"
              autoCapitalize="characters"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors?.currency)}
              aria-describedby={
                errors?.currency ? `${idPrefix}-currency-error` : undefined
              }
            />
            {errors?.currency ? (
              <p className="field-error" id={`${idPrefix}-currency-error`}>
                {errors.currency}
              </p>
            ) : null}
          </div>
        </div>

        <fieldset className="order-items">
          <legend>Ítems de la orden</legend>
          {errors?.items ? (
            <p className="field-error" id={`${idPrefix}-items-error`}>
              {errors.items}
            </p>
          ) : null}

          <ul className="order-items__list">
            {values.items.map((item, index) => {
              const currentErrors = itemErrors[index] ?? {};
              const baseId = `${idPrefix}-item-${index}`;
              return (
                <li className="order-item" key={baseId}>
                  <div className="form-field">
                    <label htmlFor={`${baseId}-product-id`}>
                      ID del producto
                    </label>
                    <input
                      id={`${baseId}-product-id`}
                      type="text"
                      value={item.productId}
                      onChange={(event) =>
                        this.updateItem(index, {
                          productId: event.target.value,
                        })
                      }
                      disabled={isSubmitting}
                      aria-invalid={Boolean(currentErrors.productId)}
                    />
                    {currentErrors.productId ? (
                      <p className="field-error">{currentErrors.productId}</p>
                    ) : null}
                  </div>

                  <div className="form-field">
                    <label htmlFor={`${baseId}-product-name`}>
                      Nombre del producto
                    </label>
                    <input
                      id={`${baseId}-product-name`}
                      type="text"
                      value={item.productName}
                      onChange={(event) =>
                        this.updateItem(index, {
                          productName: event.target.value,
                        })
                      }
                      disabled={isSubmitting}
                      aria-invalid={Boolean(currentErrors.productName)}
                    />
                    {currentErrors.productName ? (
                      <p className="field-error">
                        {currentErrors.productName}
                      </p>
                    ) : null}
                  </div>

                  <div className="form-field">
                    <label htmlFor={`${baseId}-quantity`}>Cantidad</label>
                    <input
                      id={`${baseId}-quantity`}
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={item.quantity}
                      onChange={(event) =>
                        this.updateItem(index, {
                          quantity: event.target.value,
                        })
                      }
                      disabled={isSubmitting}
                      aria-invalid={Boolean(currentErrors.quantity)}
                    />
                    {currentErrors.quantity ? (
                      <p className="field-error">{currentErrors.quantity}</p>
                    ) : null}
                  </div>

                  <div className="form-field">
                    <label htmlFor={`${baseId}-unit-price`}>
                      Precio unitario
                    </label>
                    <input
                      id={`${baseId}-unit-price`}
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      value={item.unitPrice}
                      onChange={(event) =>
                        this.updateItem(index, {
                          unitPrice: event.target.value,
                        })
                      }
                      disabled={isSubmitting}
                      aria-invalid={Boolean(currentErrors.unitPrice)}
                    />
                    {currentErrors.unitPrice ? (
                      <p className="field-error">{currentErrors.unitPrice}</p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    className="order-item__remove"
                    onClick={() => this.removeItem(index)}
                    disabled={isSubmitting || values.items.length <= 1}
                    aria-label={`Quitar ítem ${index + 1}`}
                  >
                    Quitar
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={this.addItem}
            disabled={isSubmitting}
          >
            Agregar ítem
          </button>
        </fieldset>

        <div className="form-actions">
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Guardando…'
              : (submitLabel ??
                (mode === 'create' ? 'Crear orden' : 'Guardar cambios'))}
          </button>
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancelar
            </button>
          ) : null}
        </div>
      </form>
    );
  }
}

export default OrderForm;

// === ARCHIVO: client/src/features/orders/components/OrderList.tsx ===
import type { Order, OrderStatus } from '../model/order';

export interface OrderListProps {
  orders: Order[];
  selectedOrderId?: string | null;
  isLoading?: boolean;
  isDeleting?: boolean;
  error?: string | null;
  emptyMessage?: string;
  onSelect?: (order: Order) => void;
  onEdit?: (order: Order) => void;
  onDelete?: (order: Order) => void;
  onReload?: () => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmada',
  CANCELLED: 'Cancelada',
};

const DATE_FORMATTER = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return DATE_FORMATTER.format(date);
}

/**
 * Listado presentacional de órdenes. Recibe los datos y las acciones por props:
 * no invoca la API, no conoce el puerto y no decide el flujo de confirmación.
 */
export function OrderList({
  orders,
  selectedOrderId = null,
  isLoading = false,
  isDeleting = false,
  error = null,
  emptyMessage = 'Todavía no hay órdenes registradas.',
  onSelect,
  onEdit,
  onDelete,
  onReload,
}: OrderListProps) {
  const hasOrders = orders.length > 0;
  const summary =
    orders.length === 1 ? '1 orden cargada.' : `${orders.length} órdenes cargadas.`;

  return (
    <section className="order-list" aria-labelledby="order-list-heading">
      <div className="order-list__header">
        <h2 id="order-list-heading">Órdenes</h2>
        {onReload ? (
          <button type="button" onClick={onReload} disabled={isLoading}>
            {isLoading ? 'Actualizando…' : 'Actualizar'}
          </button>
        ) : null}
      </div>

      <div className="order-list__feedback" aria-live="polite">
        {error ? (
          <p className="order-list__error" role="alert">
            {error}
          </p>
        ) : null}
        {isLoading && hasOrders ? (
          <p className="order-list__status">Actualizando órdenes…</p>
        ) : null}
      </div>

      {!hasOrders ? (
        <p className="order-list__empty">
          {isLoading ? 'Cargando órdenes…' : emptyMessage}
        </p>
      ) : (
        <div className="order-list__table-wrapper">
          <table className="order-list__table">
            <caption className="sr-only">Listado de órdenes de compra</caption>
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Cliente</th>
                <th scope="col">Estado</th>
                <th scope="col">Ítems</th>
                <th scope="col">Total</th>
                <th scope="col">Actualizada</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isSelected = order.id === selectedOrderId;
                return (
                  <tr
                    key={order.id}
                    className={isSelected ? 'order-list__row order-list__row--selected' : 'order-list__row'}
                    data-selected={isSelected ? 'true' : undefined}
                  >
                    <th scope="row">
                      <code>{order.id}</code>
                    </th>
                    <td>{order.customerId}</td>
                    <td>
                      <span className={`status-badge status-badge--${order.status.toLowerCase()}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td>{order.items.length}</td>
                    <td className="order-list__amount">
                      {formatCurrency(order.totalAmount, order.currency)}
                    </td>
                    <td>
                      <time dateTime={order.updatedAt}>{formatDate(order.updatedAt)}</time>
                    </td>
                    <td className="order-list__actions">
                      {onSelect ? (
                        <button
                          type="button"
                          onClick={() => onSelect(order)}
                          aria-pressed={isSelected}
                        >
                          Ver detalle
                        </button>
                      ) : null}
                      {onEdit ? (
                        <button
                          type="button"
                          onClick={() => onEdit(order)}
                          disabled={isDeleting}
                        >
                          Editar
                        </button>
                      ) : null}
                      {onDelete ? (
                        <button
                          type="button"
                          onClick={() => onDelete(order)}
                          disabled={isDeleting}
                          aria-label={`Eliminar orden ${order.id}`}
                        >
                          Eliminar
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="order-list__summary" aria-live="polite">
        {summary}
      </p>
    </section>
  );
}

export default OrderList;

// === ARCHIVO: client/src/features/orders/components/OrderDetail.tsx ===
import type { Order, OrderItem, OrderStatus } from '../model/order';

export interface OrderDetailProps {
  order: Order | null;
  isLoading?: boolean;
  error?: string | null;
  onEdit?: (order: Order) => void;
  onDelete?: (order: Order) => void;
  onClose?: () => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmada',
  CANCELLED: 'Cancelada',
};

function formatAmount(amount: number, currency: string): string {
  const normalizedCurrency = currency.trim().toUpperCase();
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: normalizedCurrency,
      currencyDisplay: 'code',
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${amount.toFixed(2)}`;
  }
}

function formatDateTime(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleString();
}

function itemSubtotal(item: OrderItem): number {
  return Math.round((item.quantity * item.unitPrice + Number.EPSILON) * 100) / 100;
}

export function OrderDetail({
  order,
  isLoading = false,
  error = null,
  onEdit,
  onDelete,
  onClose,
}: OrderDetailProps) {
  if (isLoading) {
    return (
      <section className="order-detail order-detail--loading" aria-busy="true">
        <p role="status">Cargando el detalle de la orden…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="order-detail order-detail--error">
        <p role="alert">{error}</p>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="order-detail order-detail--empty">
        <h2>Detalle de la orden</h2>
        <p>Selecciona una orden del listado para ver su información completa.</p>
      </section>
    );
  }

  const statusLabel = STATUS_LABELS[order.status];

  return (
    <section className="order-detail" aria-labelledby="order-detail-title">
      <header className="order-detail__header">
        <div>
          <h2 id="order-detail-title">Orden {order.id}</h2>
          <p className={`order-detail__status order-detail__status--${order.status.toLowerCase()}`}>
            Estado: {statusLabel}
          </p>
        </div>
        {onClose ? (
          <button type="button" className="order-detail__close" onClick={onClose}>
            Cerrar detalle
          </button>
        ) : null}
      </header>

      <dl className="order-detail__meta">
        <div>
          <dt>Cliente</dt>
          <dd>{order.customerId}</dd>
        </div>
        <div>
          <dt>Versión</dt>
          <dd>{order.version}</dd>
        </div>
        <div>
          <dt>Creada</dt>
          <dd>
            <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
          </dd>
        </div>
        <div>
          <dt>Actualizada</dt>
          <dd>
            <time dateTime={order.updatedAt}>{formatDateTime(order.updatedAt)}</time>
          </dd>
        </div>
      </dl>

      <table className="order-detail__items">
        <caption>Ítems de la orden</caption>
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th scope="col">Cantidad</th>
            <th scope="col">Precio unitario</th>
            <th scope="col">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={`${item.productId}-${item.productName}`}>
              <td>
                <span className="order-detail__product-name">{item.productName}</span>
                <span className="order-detail__product-id">{item.productId}</span>
              </td>
              <td>{item.quantity}</td>
              <td>{formatAmount(item.unitPrice, order.currency)}</td>
              <td>{formatAmount(itemSubtotal(item), order.currency)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={3}>
              Total
            </th>
            <td>{formatAmount(order.totalAmount, order.currency)}</td>
          </tr>
        </tfoot>
      </table>

      {onEdit || onDelete ? (
        <div className="order-detail__actions">
          {onEdit ? (
            <button type="button" onClick={() => onEdit(order)}>
              Editar orden
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              className="order-detail__delete"
              onClick={() => onDelete(order)}
            >
              Eliminar orden
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export default OrderDetail;

// === ARCHIVO: client/src/features/orders/components/ConfirmDeleteDialog.tsx ===
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent,
} from 'react';

import type { Order } from '../model/order';

export interface ConfirmDeleteDialogProps {
  order: Order | null;
  open?: boolean;
  isDeleting?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

function formatAmount(amount: number, currency: string): string {
  const normalizedCurrency = currency.trim().toUpperCase();
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: normalizedCurrency,
      currencyDisplay: 'code',
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${amount.toFixed(2)}`;
  }
}

/**
 * Diálogo presentacional de confirmación. No conoce HTTP ni el estado de la
 * eliminación: recibe la orden candidata y notifica confirmar o cancelar.
 */
export function ConfirmDeleteDialog({
  order,
  open = true,
  isDeleting = false,
  error = null,
  onConfirm,
  onCancel,
}: ConfirmDeleteDialogProps) {
  if (!order || !open) {
    return null;
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target === event.currentTarget && !isDeleting) {
      onCancel();
    }
  };

  const handleKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
  ): void => {
    if (event.key === 'Escape' && !isDeleting) {
      event.stopPropagation();
      onCancel();
    }
  };

  const handleConfirm = (): void => {
    if (!isDeleting) {
      onConfirm();
    }
  };

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={handleBackdropClick}
      onKeyDown={handleKeyDown}
    >
      <section
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-description"
      >
        <h2 id="confirm-delete-title">Eliminar orden</h2>
        <p id="confirm-delete-description">
          Vas a eliminar la orden <strong>{order.id}</strong> del cliente{' '}
          <strong>{order.customerId}</strong> por un total de{' '}
          <strong>{formatAmount(order.totalAmount, order.currency)}</strong>.
          Esta acción no se puede deshacer.
        </p>
        <p className="dialog__hint">
          Si la orden cambió mientras la revisabas, la API rechazará la
          eliminación para proteger la versión más reciente.
        </p>

        {error ? (
          <p className="dialog__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="dialog__actions">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="dialog__confirm"
            onClick={handleConfirm}
            disabled={isDeleting}
            aria-busy={isDeleting}
          >
            {isDeleting ? 'Eliminando…' : 'Sí, eliminar orden'}
          </button>
        </div>
      </section>
    </div>
  );
}

export default ConfirmDeleteDialog;

// === ARCHIVO: client/src/app/App.tsx ===
import { useMemo } from 'react';
import { loadRuntimeConfig } from './runtime-config';
import { createHttpOrdersApi } from '../services/orders/http-orders-api';
import type { OrdersApi } from '../features/orders/ports/orders-api';
import { OrdersPage } from '../features/orders/OrdersPage';

type BootstrapState =
  | { readonly status: 'ready'; readonly api: OrdersApi }
  | { readonly status: 'error'; readonly message: string };

function describeBootstrapError(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return 'No fue posible inicializar la configuración de la API de órdenes.';
}

function createBootstrapState(): BootstrapState {
  try {
    const runtimeConfig = loadRuntimeConfig();
    return { status: 'ready', api: createHttpOrdersApi(runtimeConfig) };
  } catch (error) {
    return { status: 'error', message: describeBootstrapError(error) };
  }
}

export function App() {
  const bootstrap = useMemo(createBootstrapState, []);

  if (bootstrap.status === 'error') {
    return (
      <main className="app-shell">
        <section className="app-fatal" role="alert" aria-live="assertive">
          <h1>No se pudo iniciar el gestor de órdenes</h1>
          <p>{bootstrap.message}</p>
          <p>
            Revisa la variable VITE_API_BASE_URL y confirma que la API de órdenes esté
            disponible antes de recargar la página.
          </p>
        </section>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Gestión de órdenes</h1>
        <p>
          Crea, consulta, actualiza y elimina órdenes de compra persistidas a través de la
          API de órdenes.
        </p>
      </header>

      <OrdersPage api={bootstrap.api} />

      <footer className="app-footer">
        <small>
          Los cambios se envían a la API configurada para este entorno; la interfaz nunca
          accede directamente a DynamoDB ni maneja credenciales.
        </small>
      </footer>
    </div>
  );
}

export default App;

// === ARCHIVO: client/src/features/orders/OrdersPage.tsx ===
import { Component } from 'react';

import { ConfirmDeleteDialog } from './components/ConfirmDeleteDialog';
import { OrderDetail } from './components/OrderDetail';
import { OrderForm } from './components/OrderForm';
import { OrderList } from './components/OrderList';
import { useCreateOrder } from './hooks/use-create-order';
import { useDeleteOrder } from './hooks/use-delete-order';
import { useOrders } from './hooks/use-orders';
import { useUpdateOrder } from './hooks/use-update-order';
import type {
  CreateOrderInput,
  Order,
  UpdateOrderInput,
} from './model/order';
import type {
  OrderFormValues,
  ValidOrderForm,
} from './model/order-validation';
import type { OrdersApi } from './ports/orders-api';

export interface OrdersPageProps {
  api: OrdersApi;
}

interface OrdersWorkspaceProps {
  orders: Order[];
  selected: Order | null;
  isListLoading: boolean;
  listError: string | null;
  reloadOrders: () => Promise<void>;
  selectOrder: (orderId: string) => Promise<void>;
  setCreateValues: (patch: Partial<CreateOrderInput>) => void;
  submitCreate: () => Promise<void>;
  createdOrder: Order | null;
  isCreating: boolean;
  createError: string | null;
  beginEdit: (order: Order) => void;
  changeUpdate: (patch: UpdateOrderInput) => void;
  saveUpdate: () => Promise<void>;
  isUpdating: boolean;
  updateError: string | null;
  removeOrder: (order: Order) => Promise<void>;
  isDeleting: boolean;
  deleteError: string | null;
}

type PanelMode = 'create' | 'edit';

interface UpdateSettlement {
  orderId: string;
  threw: boolean;
}

interface DeleteSettlement {
  orderId: string;
  threw: boolean;
}

interface OrdersWorkspaceState {
  panelMode: PanelMode;
  editingOrder: Order | null;
  createFormVersion: number;
  pendingCreate: CreateOrderInput | null;
  createFallbackError: string | null;
  pendingUpdate: UpdateOrderInput | null;
  updateSettlement: UpdateSettlement | null;
  updateFallbackError: string | null;
  deleteCandidate: Order | null;
  deleteInFlightId: string | null;
  deleteSettlement: DeleteSettlement | null;
  deleteFallbackError: string | null;
  deletedOrderIds: ReadonlySet<string>;
  dismissedOrderId: string | null;
  notice: string | null;
}

function toOrderFormValues(order: Order): OrderFormValues {
  return {
    customerId: order.customerId,
    currency: order.currency,
    items: order.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: String(item.quantity),
      unitPrice: String(item.unitPrice),
    })),
  };
}

function toCreateOrderInput(values: ValidOrderForm): CreateOrderInput {
  return {
    customerId: values.customerId.trim(),
    currency: values.currency.trim().toUpperCase(),
    items: values.items.map((item) => ({
      productId: item.productId.trim(),
      productName: item.productName.trim(),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  };
}

function toUpdateOrderInput(
  values: ValidOrderForm,
  expectedVersion: number,
): UpdateOrderInput {
  return {
    expectedVersion,
    customerId: values.customerId.trim(),
    currency: values.currency.trim().toUpperCase(),
    items: values.items.map((item) => ({
      productId: item.productId.trim(),
      productName: item.productName.trim(),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  };
}

function toErrorMessage(caught: unknown, fallback: string): string {
  if (caught instanceof Error && caught.message.trim().length > 0) {
    return caught.message;
  }
  return fallback;
}

/**
 * Contenedor de la feature: obtiene el estado remoto exclusivamente de los
 * hooks de órdenes y lo entrega a la vista. No implementa operaciones CRUD.
 */
export function OrdersPage({ api }: OrdersPageProps) {
  const ordersState = useOrders(api);
  const createState = useCreateOrder(api);
  const updateState = useUpdateOrder(api);
  const deleteState = useDeleteOrder(api);

  return (
    <OrdersWorkspace
      orders={ordersState.orders}
      selected={ordersState.selected}
      isListLoading={ordersState.isLoading}
      listError={ordersState.error}
      reloadOrders={ordersState.reload}
      selectOrder={ordersState.select}
      setCreateValues={createState.setValues}
      submitCreate={createState.submit}
      createdOrder={createState.created}
      isCreating={createState.isSubmitting}
      createError={createState.error}
      beginEdit={updateState.beginEdit}
      changeUpdate={updateState.change}
      saveUpdate={updateState.save}
      isUpdating={updateState.isSaving}
      updateError={updateState.error}
      removeOrder={deleteState.remove}
      isDeleting={deleteState.isDeleting}
      deleteError={deleteState.error}
    />
  );
}

/**
 * Vista de la página. Conserva solo preocupación de interfaz: panel activo,
 * orden en edición, diálogo de confirmación y avisos. Toda operación remota se
 * delega en los hooks recibidos por props.
 */
class OrdersWorkspace extends Component<
  OrdersWorkspaceProps,
  OrdersWorkspaceState
> {
  private handledCreatedId: string | null = null;

  state: OrdersWorkspaceState = {
    panelMode: 'create',
    editingOrder: null,
    createFormVersion: 0,
    pendingCreate: null,
    createFallbackError: null,
    pendingUpdate: null,
    updateSettlement: null,
    updateFallbackError: null,
    deleteCandidate: null,
    deleteInFlightId: null,
    deleteSettlement: null,
    deleteFallbackError: null,
    deletedOrderIds: new Set<string>(),
    dismissedOrderId: null,
    notice: null,
  };

  componentDidUpdate(): void {
    this.syncCreatedOrder();
    this.flushPendingCreate();
    this.flushPendingUpdate();
    this.settleUpdate();
    this.settleDelete();
  }

  private syncCreatedOrder(): void {
    const { createdOrder } = this.props;
    if (!createdOrder || this.handledCreatedId === createdOrder.id) {
      return;
    }

    this.handledCreatedId = createdOrder.id;
    this.setState((current) => ({
      createFormVersion: current.createFormVersion + 1,
      panelMode: 'create',
      editingOrder: null,
      dismissedOrderId: null,
      notice: `La orden ${createdOrder.id} se creó correctamente.`,
    }));

    void (async () => {
      try {
        await this.props.reloadOrders();
        await this.props.selectOrder(createdOrder.id);
      } catch {
        // El estado de error recuperable lo expone el hook de órdenes.
      }
    })();
  }

  private flushPendingCreate(): void {
    const { pendingCreate } = this.state;
    if (!pendingCreate || this.props.isCreating) {
      return;
    }

    this.setState({ pendingCreate: null });
    void (async () => {
      try {
        await this.props.submitCreate();
      } catch (caught) {
        this.setState({
          createFallbackError: toErrorMessage(
            caught,
            'No se pudo crear la orden.',
          ),
        });
      }
    })();
  }

  private flushPendingUpdate(): void {
    const { pendingUpdate, editingOrder } = this.state;
    if (!pendingUpdate || this.props.isUpdating) {
      return;
    }

    this.setState({ pendingUpdate: null });
    const orderId = editingOrder?.id ?? '';

    void (async () => {
      let threw = false;
      try {
        await this.props.saveUpdate();
      } catch (caught) {
        threw = true;
        this.setState({
          updateFallbackError: toErrorMessage(
            caught,
            'No se pudo actualizar la orden.',
          ),
        });
      }
      this.setState({ updateSettlement: { orderId, threw } });
    })();
  }

  private settleUpdate(): void {
    const { updateSettlement } = this.state;
    if (!updateSettlement) {
      return;
    }

    const failed =
      updateSettlement.threw || Boolean(this.props.updateError);
    this.setState({ updateSettlement: null });

    if (failed) {
      return;
    }

    const { orderId } = updateSettlement;
    this.setState({
      editingOrder: null,
      panelMode: 'create',
      dismissedOrderId: null,
      notice: 'La orden se actualizó correctamente.',
    });

    void (async () => {
      try {
        await this.props.reloadOrders();
        if (orderId) {
          await this.props.selectOrder(orderId);
        }
      } catch {
        // El estado de error recuperable lo expone el hook de órdenes.
      }
    })();
  }

  private settleDelete(): void {
    const { deleteSettlement } = this.state;
    if (!deleteSettlement) {
      return;
    }

    const { orderId } = deleteSettlement;
    const failed =
      deleteSettlement.threw || Boolean(this.props.deleteError);

    if (failed) {
      this.setState({
        deleteSettlement: null,
        deleteInFlightId: null,
      });
      return;
    }

    const selectedId = this.props.selected?.id ?? null;

    this.setState((current) => {
      const nextDeleted = new Set(current.deletedOrderIds);
      nextDeleted.add(orderId);
      return {
        deleteSettlement: null,
        deletedOrderIds: nextDeleted,
        deleteInFlightId: null,
        deleteCandidate:
          current.deleteCandidate?.id === orderId
            ? null
            : current.deleteCandidate,
        dismissedOrderId:
          selectedId === orderId ? orderId : current.dismissedOrderId,
        notice: 'La orden se eliminó correctamente.',
      };
    });

    void this.props.reloadOrders().catch(() => undefined);
  }

  private handleCreateSubmit = (values: ValidOrderForm): void => {
    const input = toCreateOrderInput(values);
    this.props.setCreateValues(input);
    this.setState({
      pendingCreate: input,
      createFallbackError: null,
      notice: null,
    });
  };

  private handleStartEdit = (order: Order): void => {
    this.props.beginEdit(order);
    this.setState({
      editingOrder: order,
      panelMode: 'edit',
      pendingUpdate: null,
      updateFallbackError: null,
      notice: null,
    });
  };

  private handleUpdateSubmit = (values: ValidOrderForm): void => {
    const { editingOrder } = this.state;
    if (!editingOrder) {
      return;
    }

    const input = toUpdateOrderInput(values, editingOrder.version);
    this.props.changeUpdate(input);
    this.setState({
      pendingUpdate: input,
      updateFallbackError: null,
      notice: null,
    });
  };

  private handleShowCreate = (): void => {
    this.setState({
      panelMode: 'create',
      editingOrder: null,
      pendingUpdate: null,
      updateFallbackError: null,
    });
  };

  private handleCancelEdit = (): void => {
    this.setState({
      panelMode: 'create',
      editingOrder: null,
      pendingUpdate: null,
      updateFallbackError: null,
    });
  };

  private handleSelectOrder = (order: Order): void => {
    this.setState({ dismissedOrderId: null });
    void this.props.selectOrder(order.id).catch(() => undefined);
  };

  private handleCloseDetail = (): void => {
    const { selected } = this.props;
    if (selected) {
      this.setState({ dismissedOrderId: selected.id });
    }
  };

  private handleReload = (): void => {
    void this.props.reloadOrders().catch(() => undefined);
  };

  private handleDeleteRequest = (order: Order): void => {
    if (this.state.deleteInFlightId !== null) {
      return;
    }
    this.setState({
      deleteFallbackError: null,
      deleteCandidate: order,
    });
  };

  private handleCancelDelete = (): void => {
    if (this.props.isDeleting || this.state.deleteInFlightId !== null) {
      return;
    }
    this.setState({
      deleteCandidate: null,
      deleteFallbackError: null,
    });
  };

  private handleConfirmDelete = (): void => {
    const { deleteCandidate, deleteInFlightId } = this.state;
    if (!deleteCandidate || deleteInFlightId !== null) {
      return;
    }

    const order = deleteCandidate;
    this.setState({
      deleteInFlightId: order.id,
      deleteFallbackError: null,
      notice: null,
    });

    void (async () => {
      let threw = false;
      try {
        await this.props.removeOrder(order);
      } catch (caught) {
        threw = true;
        this.setState({
          deleteFallbackError: toErrorMessage(
            caught,
            'No se pudo eliminar la orden.',
          ),
        });
      }
      this.setState({
        deleteSettlement: { orderId: order.id, threw },
      });
    })();
  };

  render() {
    const {
      orders,
      selected,
      isListLoading,
      listError,
      isCreating,
      createError,
      isUpdating,
      updateError,
      isDeleting,
      deleteError,
    } = this.props;
    const {
      panelMode,
      editingOrder,
      createFormVersion,
      createFallbackError,
      updateFallbackError,
      deleteCandidate,
      deleteInFlightId,
      deleteFallbackError,
      deletedOrderIds,
      dismissedOrderId,
      notice,
    } = this.state;

    const visibleOrders = orders.filter(
      (order) =>
        !deletedOrderIds.has(order.id) && order.id !== deleteInFlightId,
    );

    const visibleSelectedOrder =
      selected !== null &&
      selected.id !== dismissedOrderId &&
      selected.id !== deleteInFlightId &&
      !deletedOrderIds.has(selected.id)
        ? selected
        : null;

    const editInitialValues: OrderFormValues | undefined = editingOrder
      ? toOrderFormValues(editingOrder)
      : undefined;

    const deleteInProgress = isDeleting || deleteInFlightId !== null;
    const isEditing = panelMode === 'edit' && editingOrder !== null;

    return (
      <div className="orders-page">
        {notice ? (
          <p
            className="orders-page__notice"
            role="status"
            aria-live="polite"
          >
            {notice}
          </p>
        ) : null}

        <div className="orders-page__workspace">
          <OrderList
            orders={visibleOrders}
            selectedOrderId={visibleSelectedOrder?.id ?? null}
            isLoading={isListLoading}
            isDeleting={deleteInProgress}
            error={listError}
            emptyMessage="No hay órdenes registradas. Crea la primera desde el formulario."
            onSelect={this.handleSelectOrder}
            onEdit={this.handleStartEdit}
            onDelete={this.handleDeleteRequest}
            onReload={this.handleReload}
          />

          <OrderDetail
            order={visibleSelectedOrder}
            isLoading={isListLoading && !visibleSelectedOrder}
            error={visibleSelectedOrder ? null : listError}
            onEdit={this.handleStartEdit}
            onDelete={this.handleDeleteRequest}
            onClose={this.handleCloseDetail}
          />
        </div>

        <section
          className="orders-page__editor"
          aria-labelledby="orders-editor-title"
        >
          <div className="orders-page__editor-header">
            <h2 id="orders-editor-title">
              {isEditing ? 'Editar orden' : 'Nueva orden'}
            </h2>
            {isEditing ? (
              <button type="button" onClick={this.handleShowCreate}>
                Crear una orden nueva
              </button>
            ) : null}
          </div>

          {isEditing && editingOrder ? (
            <OrderForm
              key={`edit-${editingOrder.id}-${editingOrder.version}`}
              mode="edit"
              initialValues={editInitialValues}
              isSubmitting={isUpdating}
              serverError={updateError ?? updateFallbackError}
              onSubmit={this.handleUpdateSubmit}
              onCancel={this.handleCancelEdit}
              submitLabel="Guardar cambios"
            />
          ) : (
            <OrderForm
              key={`create-${createFormVersion}`}
              mode="create"
              isSubmitting={isCreating}
              serverError={createError ?? createFallbackError}
              onSubmit={this.handleCreateSubmit}
              submitLabel="Crear orden"
            />
          )}
        </section>

        <ConfirmDeleteDialog
          order={deleteCandidate}
          open={deleteCandidate !== null}
          isDeleting={deleteInProgress}
          error={deleteError ?? deleteFallbackError}
          onConfirm={this.handleConfirmDelete}
          onCancel={this.handleCancelDelete}
        />
      </div>
    );
  }
}

export default OrdersPage;

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/variables.tf ===
# Variables de entrada del módulo raíz. Los valores concretos por ambiente
# viven en environments/<ambiente>/terraform.tfvars; aquí solo se declara
# el contrato, con valores por defecto seguros para desarrollo.

variable "environment" {
  description = "Ambiente de despliegue de la infraestructura (dev, staging o prod). Se usa en nombres y etiquetas."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "El ambiente debe ser uno de: dev, staging, prod."
  }
}

variable "application_name" {
  description = "Nombre corto de la aplicación. Se usa como prefijo en los nombres físicos de los recursos."
  type        = string
  default     = "orders-platform"

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.application_name))
    error_message = "El nombre de la aplicación solo admite minúsculas, números y guiones."
  }
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB donde se persisten las órdenes de compra."
  type        = string
  default     = "orders"

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres y solo usar letras, números, guion, guion bajo o punto."
  }
}

variable "kms_key_arn" {
  description = "ARN de una clave KMS administrada por el cliente para cifrar la tabla. Si es null se usa la clave administrada por AWS."
  type        = string
  default     = null
}

variable "enable_point_in_time_recovery" {
  description = "Habilita la recuperación a un punto en el tiempo (PITR) para restaurar la tabla ante borrados accidentales."
  type        = bool
  default     = true
}

variable "stream_enabled" {
  description = "Habilita DynamoDB Streams sobre la tabla para reaccionar a cambios en las órdenes."
  type        = bool
  default     = true
}

variable "stream_view_type" {
  description = "Contenido que publica el stream por cada cambio en un ítem de la tabla."
  type        = string
  default     = "NEW_AND_OLD_IMAGES"

  validation {
    condition     = contains(["KEYS_ONLY", "NEW_IMAGE", "OLD_IMAGE", "NEW_AND_OLD_IMAGES"], var.stream_view_type)
    error_message = "El tipo de vista del stream debe ser KEYS_ONLY, NEW_IMAGE, OLD_IMAGE o NEW_AND_OLD_IMAGES."
  }
}

variable "deletion_protection_enabled" {
  description = "Protege la tabla contra borrados accidentales. Se recomienda activarlo en ambientes productivos."
  type        = bool
  default     = false
}

variable "gsi_projected_attributes" {
  description = "Atributos que el índice de listado proyecta además de las claves, para evitar lecturas adicionales a la tabla."
  type        = list(string)
  default     = ["userId", "status", "total", "currency", "updatedAt"]
}

variable "execution_role_name" {
  description = "Nombre del rol IAM de ejecución de la API al que se le adjunta la política de la tabla. Si es null no se asocia ningún rol."
  type        = string
  default     = null
}

variable "additional_tags" {
  description = "Etiquetas adicionales que se fusionan con las etiquetas comunes de ambiente y aplicación."
  type        = map(string)
  default     = {}
}

// === ARCHIVO: infra/modules/orders-table/main.tf ===
locals {
  common_tags = merge(
    {
      Application = var.application_name
      Environment = var.environment
      ManagedBy   = "terraform"
      Component   = "orders-table"
    },
    var.additional_tags,
  )
}

# Tabla de órdenes con clave de partición orderId. El atributo entityType
# permite que el índice global liste las órdenes por tipo y fecha de creación
# sin necesidad de ejecutar un Scan sobre toda la tabla.
resource "aws_dynamodb_table" "orders" {
  name         = var.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = var.partition_key_name

  stream_enabled   = var.stream_enabled
  stream_view_type = var.stream_enabled ? var.stream_view_type : null

  deletion_protection_enabled = var.deletion_protection_enabled

  attribute {
    name = var.partition_key_name
    type = "S"
  }

  attribute {
    name = var.entity_type_attribute_name
    type = "S"
  }

  attribute {
    name = var.created_at_attribute_name
    type = "S"
  }

  global_secondary_index {
    name               = var.gsi_name
    hash_key           = var.entity_type_attribute_name
    range_key          = var.created_at_attribute_name
    projection_type    = "INCLUDE"
    non_key_attributes = var.gsi_projected_attributes
  }

  server_side_encryption {
    enabled     = true
    kms_key_arn = var.kms_key_arn
  }

  point_in_time_recovery {
    enabled = var.enable_point_in_time_recovery
  }

  tags = local.common_tags
}

// === ARCHIVO: infra/modules/orders-table/variables.tf ===
variable "environment" {
  description = "Ambiente de despliegue. Forma parte de las etiquetas comunes y de los nombres derivados."
  type        = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "El ambiente debe ser uno de: dev, staging, prod."
  }
}

variable "application_name" {
  description = "Nombre corto de la aplicación usado como prefijo de los recursos del módulo."
  type        = string
  default     = "orders-platform"
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes."
  type        = string

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres y solo usar letras, números, guion, guion bajo o punto."
  }
}

variable "partition_key_name" {
  description = "Nombre del atributo que actúa como clave de partición de la tabla; por defecto el identificador de la orden."
  type        = string
  default     = "orderId"
}

variable "entity_type_attribute_name" {
  description = "Atributo que clasifica el tipo de entidad del ítem y sirve como clave de partición del índice de listado."
  type        = string
  default     = "entityType"
}

variable "created_at_attribute_name" {
  description = "Atributo con la marca de tiempo ISO 8601 de creación, usado como clave de ordenación del índice de listado."
  type        = string
  default     = "createdAt"
}

variable "gsi_name" {
  description = "Nombre del índice global secundario que soporta el listado de órdenes por tipo y fecha."
  type        = string
  default     = "entityType-createdAt-index"
}

variable "gsi_projected_attributes" {
  description = "Atributos no clave proyectados en el índice para resolver el listado con una sola consulta."
  type        = list(string)
  default     = ["userId", "status", "total", "currency", "updatedAt"]
}

variable "kms_key_arn" {
  description = "ARN de la clave KMS para el cifrado del lado del servidor. Con null se usa la clave administrada por AWS para DynamoDB."
  type        = string
  default     = null
}

variable "enable_point_in_time_recovery" {
  description = "Activa PITR en la tabla para restauraciones puntuales."
  type        = bool
  default     = true
}

variable "stream_enabled" {
  description = "Activa DynamoDB Streams sobre la tabla."
  type        = bool
  default     = true
}

variable "stream_view_type" {
  description = "Tipo de imagen que publica el stream cuando está habilitado."
  type        = string
  default     = "NEW_AND_OLD_IMAGES"

  validation {
    condition     = contains(["KEYS_ONLY", "NEW_IMAGE", "OLD_IMAGE", "NEW_AND_OLD_IMAGES"], var.stream_view_type)
    error_message = "El tipo de vista del stream debe ser KEYS_ONLY, NEW_IMAGE, OLD_IMAGE o NEW_AND_OLD_IMAGES."
  }
}

variable "deletion_protection_enabled" {
  description = "Impide eliminar la tabla mientras esté activa la protección. Recomendado en producción."
  type        = bool
  default     = false
}

variable "policy_name" {
  description = "Nombre opcional de la política IAM. Si es null se deriva de la aplicación y el ambiente."
  type        = string
  default     = null
}

variable "additional_tags" {
  description = "Etiquetas adicionales que se fusionan con las comunes del módulo."
  type        = map(string)
  default     = {}
}

// === ARCHIVO: infra/modules/orders-table/iam.tf ===
# Política de mínimo privilegio para el acceso a datos de la API de órdenes.
# Las operaciones de ítems se limitan al ARN de la tabla y las consultas por
# índice se limitan al ARN del índice de listado; no se usan comodines de recurso.
data "aws_iam_policy_document" "orders_table_access" {
  statement {
    sid    = "OrdersTableItemOperations"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
      "dynamodb:Query",
      "dynamodb:BatchGetItem",
      "dynamodb:BatchWriteItem",
      "dynamodb:DescribeTable",
    ]

    resources = [aws_dynamodb_table.orders.arn]
  }

  statement {
    sid    = "OrdersTableIndexQueries"
    effect = "Allow"

    actions = [
      "dynamodb:Query",
    ]

    resources = [
      "${aws_dynamodb_table.orders.arn}/index/${var.gsi_name}",
    ]
  }
}

resource "aws_iam_policy" "orders_table_access" {
  name = coalesce(
    var.policy_name,
    "${var.application_name}-${var.environment}-orders-table-access",
  )

  description = "Acceso de mínimo privilegio de la API de órdenes a la tabla ${var.table_name} y a su índice de listado."
  policy      = data.aws_iam_policy_document.orders_table_access.json
  tags        = local.common_tags
}

# Para asociar la política al rol de ejecución de la API, en el módulo raíz:
#
# resource "aws_iam_role_policy_attachment" "orders_table_access" {
#   role       = var.execution_role_name
#   policy_arn = module.orders_table.policy_arn
# }
#
# El rol debe existir previamente (por ejemplo, el rol de la función Lambda,
# del servicio ECS o de la instancia que hospeda la API). No se crean roles,
# usuarios ni credenciales dentro de este módulo.

// === ARCHIVO: infra/modules/orders-table/outputs.tf ===
output "table_id" {
  description = "Identificador de la tabla DynamoDB de órdenes."
  value       = aws_dynamodb_table.orders.id
}

output "table_name" {
  description = "Nombre físico de la tabla; se inyecta a la API como variable de entorno."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN de la tabla, útil para construir políticas adicionales o alarmas."
  value       = aws_dynamodb_table.orders.arn
}

output "stream_arn" {
  description = "ARN del stream de la tabla cuando está habilitado; null en caso contrario."
  value       = try(aws_dynamodb_table.orders.stream_arn, null)
}

output "gsi_name" {
  description = "Nombre del índice global secundario de listado por tipo y fecha de creación."
  value       = var.gsi_name
}

output "gsi_arn" {
  description = "ARN del índice global secundario de listado; las consultas del listado deben apuntar a este recurso."
  value       = "${aws_dynamodb_table.orders.arn}/index/${var.gsi_name}"
}

output "policy_arn" {
  description = "ARN de la política IAM de acceso a la tabla y a su índice."
  value       = aws_iam_policy.orders_table_access.arn
}

output "policy_name" {
  description = "Nombre de la política IAM creada por el módulo."
  value       = aws_iam_policy.orders_table_access.name
}

output "policy_id" {
  description = "Identificador único de la política IAM creada por el módulo."
  value       = aws_iam_policy.orders_table_access.policy_id
}

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
// Valores no sensibles del entorno de desarrollo.
// Las credenciales AWS se resuelven fuera de Terraform mediante AWS SSO,
// variables de entorno del proceso o el rol asignado al runner de CI/CD.
environment      = "dev"
application_name = "orders-platform"
table_name       = "orders-platform-dev-orders"

// En desarrollo se mantiene cifrado administrado por AWS para evitar
// administrar una clave KMS propia. En ambientes regulados puede inyectarse
// el ARN de una clave administrada por el cliente sin cambiar el módulo.
kms_key_arn = null

enable_point_in_time_recovery = true
stream_enabled                = true
stream_view_type              = "NEW_AND_OLD_IMAGES"

// Permite destruir y recrear el ambiente de desarrollo durante las prácticas.
// En producción este valor debe cambiarse a true junto con deletion_protection.
deletion_protection_enabled = false

gsi_projected_attributes = [
  "userId",
  "status",
  "total",
  "currency",
  "updatedAt"
]

// Si el rol de ejecución de la API ya existe, se indica su nombre para asociar
// la política generada. Con null solo se crea la política y se expone su ARN.
execution_role_name = null

additional_tags = {
  CostCenter = "engineering-training"
  Owner      = "orders-team"
  ManagedBy  = "terraform"
  DataClass  = "internal"
}

// === ARCHIVO: infra/README.md ===
# Infraestructura de órdenes en DynamoDB

Configuración Terraform de la tabla de órdenes y de su política IAM de acceso.
El módulo reutilizable aplica cifrado del lado del servidor, recuperación a un
punto en el tiempo, DynamoDB Streams, facturación bajo demanda y un índice global
secundario para consultar órdenes por tipo de entidad y fecha de creación.

## Prerrequisitos

- Terraform `>= 1.9.0, < 2.0.0`.
- AWS CLI opcional, únicamente para validar la identidad activa.
- Una cuenta AWS y credenciales temporales configuradas por AWS SSO, variables
  de entorno o el rol del runner. No se declaran access keys, secretos ni
  perfiles personales en este repositorio.
- Permisos para administrar DynamoDB, políticas IAM y, si se configura, asociar
  políticas al rol de ejecución de la API.

La identidad puede verificarse antes del despliegue con:

```bash
aws sts get-caller-identity
terraform version
```

## Despliegue del entorno de desarrollo

Ejecutar desde la raíz del proyecto:

```bash
terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -var-file="environments/dev/terraform.tfvars"
terraform apply -var-file="environments/dev/terraform.tfvars"
```

Revisar el plan antes de confirmar el `apply`. Para retirar únicamente los
recursos creados por esta configuración:

```bash
terraform destroy -var-file="environments/dev/terraform.tfvars"
```

La protección contra eliminación está desactivada en desarrollo para facilitar
los laboratorios. Debe activarse en producción y complementarse con controles
de cambio y respaldo.

## Configuración

| Variable | Valor de desarrollo | Propósito |
|---|---|---|
| `environment` | `dev` | Identifica el ambiente y forma parte de nombres y etiquetas. |
| `application_name` | `orders-platform` | Prefijo común de la aplicación. |
| `table_name` | `orders-platform-dev-orders` | Nombre físico de la tabla. |
| `kms_key_arn` | `null` | Usa la clave administrada por AWS para DynamoDB. |
| `enable_point_in_time_recovery` | `true` | Habilita restauraciones puntuales. |
| `stream_enabled` | `true` | Publica cambios de los ítems en DynamoDB Streams. |
| `stream_view_type` | `NEW_AND_OLD_IMAGES` | Entrega la imagen anterior y la nueva de cada cambio. |
| `deletion_protection_enabled` | `false` | Permite destruir el ambiente de práctica. |
| `gsi_projected_attributes` | atributos de listado | Evita lecturas adicionales al consultar órdenes. |
| `execution_role_name` | `null` | Rol existente al que se asociará la política; si es nulo, no se crea la asociación. |
| `additional_tags` | etiquetas del equipo | Complementa las etiquetas comunes de gobierno. |

El índice `entityType-createdAt-index` utiliza `entityType` como clave de
partición y `createdAt` como clave de ordenación. Las consultas de listado deben
apuntar al índice, no ejecutar un escaneo completo de la tabla.

## Salidas

- `orders_table_name`: nombre que la API debe recibir como variable de entorno.
- `orders_table_arn`: ARN de la tabla para integraciones y alarmas.
- `orders_table_stream_arn`: ARN del stream para consumidores autorizados.
- `orders_access_policy_arn`: ARN de la política IAM de mínimo privilegio.

Para consultarlas después del despliegue:

```bash
terraform output
terraform output orders_table_name
```

## Asociación con la API

La aplicación no necesita credenciales estáticas. Su rol de ejecución debe tener
asociada la política expuesta por `orders_access_policy_arn`. Si el rol ya existe,
configurar `execution_role_name` con su nombre antes de aplicar. El nombre de la
tabla se inyecta en tiempo de ejecución mediante `ORDERS_TABLE_NAME`, tomando el
valor de `orders_table_name`.

El estado remoto debe configurarse en un backend con cifrado, bloqueo y control
de acceso. La carpeta `.terraform`, los archivos de estado y cualquier archivo
local con valores sensibles permanecen fuera del control de versiones.

// === ARCHIVO: infra/main.tf ===
# Composición raíz de la infraestructura de órdenes.
# El provider AWS y las versiones requeridas se fijan en providers.tf y versions.tf.
# Las credenciales se resuelven mediante la cadena estándar del proveedor AWS;
# no se declaran access keys, secretos ni perfiles personales en este código.

locals {
  orders_table_tags = merge(
    {
      managed_by = "terraform"
      component  = "orders-table"
    },
    var.additional_tags
  )
}

module "orders_table" {
  source = "./modules/orders-table"

  environment      = var.environment
  application_name = var.application_name
  table_name       = var.table_name

  gsi_projected_attributes = var.gsi_projected_attributes

  kms_key_arn                   = var.kms_key_arn
  enable_point_in_time_recovery = var.enable_point_in_time_recovery
  stream_enabled                = var.stream_enabled
  stream_view_type              = var.stream_view_type
  deletion_protection_enabled   = var.deletion_protection_enabled

  additional_tags = local.orders_table_tags
}

# La política de acceso se genera dentro del módulo y queda disponible como output.
# Su asociación con el rol de ejecución de la API se realiza en el componente que
# administra ese rol, por ejemplo con:
# aws iam attach-role-policy --role-name <rol-de-ejecucion> --policy-arn <arn-de-la-politica>
# De este modo la tabla no depende del ciclo de vida del cómputo que la consume.

// === ARCHIVO: infra/outputs.tf ===
output "orders_table_id" {
  description = "Identificador de la tabla DynamoDB donde se persisten las órdenes."
  value       = module.orders_table.table_id
}

output "orders_table_name" {
  description = "Nombre físico de la tabla; debe inyectarse a la API como variable de entorno."
  value       = module.orders_table.table_name
}

output "orders_table_arn" {
  description = "ARN de la tabla de órdenes para integraciones, alarmas y políticas adicionales."
  value       = module.orders_table.table_arn
}

output "orders_table_stream_arn" {
  description = "ARN del stream de cambios de la tabla; es null cuando el stream está deshabilitado."
  value       = module.orders_table.stream_arn
}

output "orders_table_gsi_name" {
  description = "Nombre del índice global secundario usado para listar órdenes por tipo y fecha de creación."
  value       = module.orders_table.gsi_name
}

output "orders_table_gsi_arn" {
  description = "ARN del índice global secundario de listado; las consultas del listado deben apuntar a este recurso."
  value       = module.orders_table.gsi_arn
}

output "orders_table_access_policy_arn" {
  description = "ARN de la política IAM de mínimo privilegio que debe asociarse al rol de ejecución de la API."
  value       = module.orders_table.policy_arn
}

output "orders_table_access_policy_name" {
  description = "Nombre de la política IAM de acceso a la tabla y a su índice."
  value       = module.orders_table.policy_name
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `orders-table` (pk `id`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "orders-table" "id"

```
