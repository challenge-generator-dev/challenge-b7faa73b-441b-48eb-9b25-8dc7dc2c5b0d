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