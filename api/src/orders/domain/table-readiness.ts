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