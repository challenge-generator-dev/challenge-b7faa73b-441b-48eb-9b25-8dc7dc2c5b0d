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