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