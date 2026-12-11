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