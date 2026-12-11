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