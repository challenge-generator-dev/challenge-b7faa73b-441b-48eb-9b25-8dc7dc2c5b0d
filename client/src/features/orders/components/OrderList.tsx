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