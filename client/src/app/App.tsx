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