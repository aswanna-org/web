import { authStorage } from './authStorage';
import { loadingBus } from './loadingBus';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export class ApiError extends Error {
  public readonly status: number;
  public readonly payload: unknown;

  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** Attach Bearer token if available */
  auth?: boolean;
  /** Opt-in global full-screen loader (default false to avoid blocking background calls) */
  showGlobalLoader?: boolean;
  /** Query string parameters; undefined/null/empty values are omitted */
  params?: Record<string, string | number | boolean | null | undefined>;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function buildUrl(
  endpoint: string,
  params?: Record<string, string | number | boolean | null | undefined>
): string {
  const base =
    endpoint.startsWith('http://') || endpoint.startsWith('https://')
      ? endpoint
      : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  if (!params) return base;

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  }

  const qs = searchParams.toString();
  if (!qs) return base;
  return `${base}${base.includes('?') ? '&' : '?'}${qs}`;
}

function extractErrorMessage(payload: unknown, fallbackStatus: number): string {
  if (payload && typeof payload === 'object') {
    const rec = payload as Record<string, unknown>;
    if (typeof rec.error === 'string' && rec.error.trim()) return rec.error;
    if (typeof rec.message === 'string' && rec.message.trim()) return rec.message;
  }
  return `Request failed with status ${fallbackStatus}`;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    body,
    auth = false,
    showGlobalLoader = false,
    params,
    headers,
    ...rest
  } = options;

  const finalHeaders = new Headers(headers);

  if (auth) {
    const token = authStorage.getToken();
    if (token && !finalHeaders.has('Authorization')) {
      finalHeaders.set('Authorization', `Bearer ${token}`);
    }
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isFormData && !finalHeaders.has('Content-Type')) {
    finalHeaders.set('Content-Type', 'application/json');
  }

  const url = buildUrl(endpoint, params);

  if (showGlobalLoader) {
    loadingBus.start();
  }

  try {
    const res = await fetch(url, {
      ...rest,
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
          ? body
          : typeof body === 'string'
          ? body
          : JSON.stringify(body),
    });

    const json: unknown = await res.json().catch(() => null);

    if (!res.ok) {
      throw new ApiError(res.status, extractErrorMessage(json, res.status), json);
    }

    return json as T;
  } finally {
    if (showGlobalLoader) {
      loadingBus.finish();
    }
  }
}

export const apiClient = {
  get<T>(endpoint: string, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}): Promise<T> {
    return apiRequest<T>(endpoint, { ...options, method: 'GET' });
  },

  post<T>(
    endpoint: string,
    body?: unknown,
    options: Omit<ApiRequestOptions, 'method' | 'body'> = {}
  ): Promise<T> {
    return apiRequest<T>(endpoint, { ...options, method: 'POST', body });
  },

  put<T>(
    endpoint: string,
    body?: unknown,
    options: Omit<ApiRequestOptions, 'method' | 'body'> = {}
  ): Promise<T> {
    return apiRequest<T>(endpoint, { ...options, method: 'PUT', body });
  },

  patch<T>(
    endpoint: string,
    body?: unknown,
    options: Omit<ApiRequestOptions, 'method' | 'body'> = {}
  ): Promise<T> {
    return apiRequest<T>(endpoint, { ...options, method: 'PATCH', body });
  },

  delete<T>(
    endpoint: string,
    options: Omit<ApiRequestOptions, 'method'> = {}
  ): Promise<T> {
    return apiRequest<T>(endpoint, { ...options, method: 'DELETE' });
  },
};

/**
 * Normalizes backend list responses by checking both `data` and `items` (and raw arrays).
 */
export function extractList<T>(response: unknown): T[] {
  if (Array.isArray(response)) return response as T[];
  if (response && typeof response === 'object') {
    const rec = response as Record<string, unknown>;
    if (Array.isArray(rec.data)) return rec.data as T[];
    if (Array.isArray(rec.items)) return rec.items as T[];
  }
  return [];
}

/**
 * Extracts normalized pagination metadata from either `pagination` or `meta`.
 */
export function extractPagination(
  response: unknown,
  fallbackLength = 0,
  defaultLimit = 10
): PaginationMeta {
  if (response && typeof response === 'object') {
    const rec = response as Record<string, unknown>;
    const meta = (rec.pagination || rec.meta) as Partial<PaginationMeta> | undefined;
    if (meta && typeof meta === 'object') {
      return {
        total: typeof meta.total === 'number' ? meta.total : fallbackLength,
        page: typeof meta.page === 'number' ? meta.page : 1,
        limit: typeof meta.limit === 'number' ? meta.limit : defaultLimit,
        totalPages: typeof meta.totalPages === 'number' && meta.totalPages > 0 ? meta.totalPages : 1,
      };
    }
  }
  return {
    total: fallbackLength,
    page: 1,
    limit: defaultLimit,
    totalPages: 1,
  };
}
