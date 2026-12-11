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