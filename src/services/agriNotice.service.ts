import {
  apiClient,
  ApiError,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';
import type {
  AgriNoticeCategoryItem,
  AgriNoticeFormOptions,
  AgriNoticeItem,
  AgriNoticeLookupItem,
} from '../admin/components/agriNotice/types';

export interface AgriNoticeQueryParams {
  page?: number;
  limit?: number;
  activeOnly?: boolean;
  categorySlug?: string;
  categoryId?: string;
  departmentId?: string;
  institutionId?: string;
  search?: string;
  signal?: AbortSignal;
}

export interface AdminAgriNoticeQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  departmentId?: string;
  institutionId?: string;
  activeOnly?: string;
  includeExpired?: boolean;
  signal?: AbortSignal;
}

export interface AgriNoticeSlugCheckResponse {
  available: boolean;
  slug?: string;
  message?: string;
  error?: string;
}

export interface AgriNoticeListResult {
  items: AgriNoticeItem[];
  pagination: PaginationMeta;
}

function normalizeEndpoint(endpoint: string): string {
  return endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
}

export const agriNoticeService = {
  async getCategories(signal?: AbortSignal): Promise<AgriNoticeCategoryItem[]> {
    const json = await apiClient.get<unknown>('/agri-notices/categories', { signal });
    return extractList<AgriNoticeCategoryItem>(json);
  },

  async getFormOptions(signal?: AbortSignal): Promise<AgriNoticeFormOptions> {
    const json = await apiClient.get<{ data?: AgriNoticeFormOptions } & Partial<AgriNoticeFormOptions>>(
      '/agri-notices/form-options',
      { auth: true, signal }
    );
    const data = json.data || json;
    return {
      categories: Array.isArray(data.categories) ? data.categories : [],
      departments: Array.isArray(data.departments) ? data.departments : [],
      institutions: Array.isArray(data.institutions) ? data.institutions : [],
      documentTypes: Array.isArray(data.documentTypes) ? data.documentTypes : [],
    };
  },

  async getNotices(query: AgriNoticeQueryParams = {}): Promise<AgriNoticeListResult> {
    const { signal, ...params } = query;
    const json = await apiClient.get<unknown>('/agri-notices', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        activeOnly: params.activeOnly ? 'true' : undefined,
        categorySlug: params.categorySlug || undefined,
        categoryId: params.categoryId || undefined,
        departmentId: params.departmentId || undefined,
        institutionId: params.institutionId || undefined,
        search: params.search?.trim() || undefined,
      },
      signal,
    });

    const items = extractList<AgriNoticeItem>(json);
    const pagination = extractPagination(json, items.length, params.limit ?? 10);
    return { items, pagination };
  },

  async getAdminNotices(query: AdminAgriNoticeQuery = {}): Promise<AgriNoticeListResult> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>('/agri-notices', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
        categoryId:
          params.categoryId && params.categoryId !== 'all' ? params.categoryId : undefined,
        departmentId:
          params.departmentId && params.departmentId !== 'all' ? params.departmentId : undefined,
        institutionId:
          params.institutionId && params.institutionId !== 'all'
            ? params.institutionId
            : undefined,
        activeOnly:
          params.activeOnly && params.activeOnly !== 'all' ? params.activeOnly : undefined,
        includeExpired:
          params.includeExpired !== undefined ? String(params.includeExpired) : 'true',
      },
      signal,
    });

    const items = extractList<AgriNoticeItem>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async getNoticeBySlugOrId(slugOrId: string, signal?: AbortSignal): Promise<AgriNoticeItem> {
    const encoded = encodeURIComponent(slugOrId);
    try {
      const json = await apiClient.get<{ data?: AgriNoticeItem } & Partial<AgriNoticeItem>>(
        `/agri-notices/slug/${encoded}`,
        { auth: true, signal }
      );
      const data = (json.data || json) as AgriNoticeItem;
      if (data && data.id) return data;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err;
      if (!(err instanceof ApiError)) throw err;
    }

    const fallback = await apiClient.get<{ data?: AgriNoticeItem } & Partial<AgriNoticeItem>>(
      `/agri-notices/${encoded}`,
      { auth: true, signal }
    );
    const data = (fallback.data || fallback) as AgriNoticeItem;
    if (!data || !data.id) {
      throw new ApiError(404, 'Notice not found');
    }
    return data;
  },

  async checkSlug(
    slug: string,
    excludeId?: string,
    signal?: AbortSignal
  ): Promise<AgriNoticeSlugCheckResponse> {
    return apiClient.get<AgriNoticeSlugCheckResponse>('/agri-notices/check-slug', {
      params: { slug, excludeId },
      signal,
    });
  },

  async uploadImage(file: File): Promise<string> {
    const fd = new FormData();
    fd.append('image', file);
    const json = await apiClient.post<{ url?: string; data?: { url?: string } }>(
      '/agri-notices/upload-image',
      fd,
      { auth: true }
    );
    const url = json?.url || json?.data?.url;
    if (!url) {
      throw new Error('No image URL returned from server.');
    }
    return url;
  },

  async uploadDocument(file: File): Promise<string> {
    const fd = new FormData();
    fd.append('file', file);
    const json = await apiClient.post<{ url?: string; data?: { url?: string } }>(
      '/agri-notices/upload-document',
      fd,
      { auth: true }
    );
    const url = json?.url || json?.data?.url;
    if (!url) {
      throw new Error('No file URL returned from server.');
    }
    return url;
  },

  async saveNotice(payload: Record<string, unknown>, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/agri-notices/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/agri-notices', payload, { auth: true });
    }
  },

  async toggleStatus(id: string, isActive: boolean): Promise<void> {
    await apiClient.patch<unknown>(
      `/agri-notices/${id}/toggle-status`,
      { isActive },
      { auth: true }
    );
  },

  async deleteNotice(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/agri-notices/${id}`, { auth: true });
  },

  async getLookups(
    endpoint: string,
    search?: string,
    signal?: AbortSignal
  ): Promise<AgriNoticeLookupItem[]> {
    const json = await apiClient.get<unknown>(normalizeEndpoint(endpoint), {
      auth: true,
      params: { search: search?.trim() || undefined },
      signal,
    });
    return extractList<AgriNoticeLookupItem>(json);
  },

  async saveLookup(
    endpoint: string,
    payload: { name: string; nameEn: string; nameSi: string; slug: string },
    editingId?: string | null
  ): Promise<void> {
    const path = normalizeEndpoint(endpoint);
    if (editingId) {
      await apiClient.put<unknown>(`${path}/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>(path, payload, { auth: true });
    }
  },

  async deleteLookup(endpoint: string, id: string): Promise<void> {
    await apiClient.delete<unknown>(`${normalizeEndpoint(endpoint)}/${id}`, { auth: true });
  },
};
