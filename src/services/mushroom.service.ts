import {
  getEntityWithFallback,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';
import type {
  MushroomAssociateOption,
  MushroomFormDropdownOptions,
  MushroomSupplierItem,
} from '../admin/components/mushroom/types';

export interface MushroomSupplierListQuery {
  auth?: boolean;
  district?: string;
  dsd?: string;
  deliveryId?: string;
  userId?: string;
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  activeOnly?: 'true' | 'false';
  signal?: AbortSignal;
}

export interface MushroomMasterDataQuery {
  page?: number;
  limit?: number;
  search?: string;
  activeOnly?: 'true' | 'false';
  signal?: AbortSignal;
}

interface MushroomUploadResponse {
  url?: string;
  urls?: string[];
  data?: { url?: string };
}

function normalizeEndpoint(endpoint: string): string {
  return endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
}

function extractMushroomPagination(
  response: unknown,
  fallbackLength: number,
  defaultLimit: number
): PaginationMeta {
  const base = extractPagination(response, fallbackLength, defaultLimit);
  if (response && typeof response === 'object') {
    const rec = response as Record<string, unknown>;
    if (!rec.pagination && !rec.meta) {
      return {
        ...base,
        total: typeof rec.total === 'number' ? rec.total : base.total,
        totalPages:
          typeof rec.totalPages === 'number' && rec.totalPages > 0
            ? rec.totalPages
            : base.totalPages,
      };
    }
  }
  return base;
}

export const mushroomService = {
  getBySlugOrId(identifier: string): Promise<MushroomSupplierItem> {
    const id = encodeURIComponent(identifier);
    return getEntityWithFallback<MushroomSupplierItem>([`/mushroom-suppliers/slug/${id}`, `/mushroom-suppliers/${id}`], { auth: true });
  },

  async getFormOptions(signal?: AbortSignal): Promise<MushroomFormDropdownOptions | null> {
    const json = await apiClient.get<{ data?: MushroomFormDropdownOptions }>(
      '/mushroom-suppliers/form-options',
      { signal }
    );
    return json?.data ?? null;
  },

  async getSuppliers(query: MushroomSupplierListQuery = {}): Promise<{
    items: MushroomSupplierItem[];
    pagination: PaginationMeta;
  }> {
    const { signal, auth = Boolean(query.userId), ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>('/mushroom-suppliers', {
      auth,
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
        district: params.district,
        dsd: params.dsd,
        deliveryId: params.deliveryId,
        userId: params.userId,
        categoryId: params.categoryId || undefined,
        activeOnly: params.activeOnly,
      },
      signal,
    });
    const items = extractList<MushroomSupplierItem>(json);
    const pagination = extractMushroomPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveSupplier(
    payload: Record<string, unknown>,
    editingId?: string | null
  ): Promise<unknown> {
    if (editingId) {
      return apiClient.put<unknown>(`/mushroom-suppliers/${editingId}`, payload, { auth: true });
    }
    return apiClient.post<unknown>('/mushroom-suppliers', payload, { auth: true });
  },

  async toggleSupplierStatus(id: string): Promise<void> {
    await apiClient.patch<unknown>(`/mushroom-suppliers/${id}/toggle-status`, undefined, {
      auth: true,
    });
  },

  async deleteSupplier(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/mushroom-suppliers/${id}`, { auth: true });
  },

  async uploadImage(file: File): Promise<string> {
    const uploadData = new FormData();
    uploadData.append('images', file);
    uploadData.append('image', file);

    const json = await apiClient.post<MushroomUploadResponse>(
      '/mushroom-suppliers/upload-images',
      uploadData
    );
    return json?.url || (Array.isArray(json?.urls) ? json.urls[0] : json?.data?.url) || '';
  },

  async getMasterData(
    endpoint: string,
    query: MushroomMasterDataQuery = {}
  ): Promise<{ items: MushroomAssociateOption[]; pagination: PaginationMeta }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>(normalizeEndpoint(endpoint), {
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
        activeOnly: params.activeOnly,
      },
      signal,
    });
    const items = extractList<MushroomAssociateOption>(json);
    const pagination = extractMushroomPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveMasterData(
    endpoint: string,
    payload: Record<string, unknown>,
    editingId?: string | null
  ): Promise<MushroomAssociateOption> {
    const path = normalizeEndpoint(endpoint);
    const json = editingId
      ? await apiClient.put<{ data?: MushroomAssociateOption } | MushroomAssociateOption>(
          `${path}/${editingId}`,
          payload,
          { auth: true }
        )
      : await apiClient.post<{ data?: MushroomAssociateOption } | MushroomAssociateOption>(
          path,
          payload,
          { auth: true }
        );
    if (json && typeof json === 'object' && 'data' in json && json.data) {
      return json.data;
    }
    return json as MushroomAssociateOption;
  },

  async toggleMasterDataStatus(endpoint: string, id: string): Promise<void> {
    await apiClient.patch<unknown>(
      `${normalizeEndpoint(endpoint)}/${id}/toggle-status`,
      undefined,
      { auth: true }
    );
  },

  async deleteMasterData(endpoint: string, id: string): Promise<void> {
    await apiClient.delete<unknown>(`${normalizeEndpoint(endpoint)}/${id}`, { auth: true });
  },
};
