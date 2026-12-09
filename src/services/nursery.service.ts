import {
  getEntityWithFallback,
  apiClient,
  ApiError,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';
import type {
  AssociateOption,
  FormDropdownOptions,
  NurseryItem,
} from '../admin/components/nursery/types';

export interface NurseryListQuery {
  district?: string;
  dsd?: string;
  categoryId?: string;
  cropId?: string;
  varietyId?: string;
  publicOnly?: boolean;
  userId?: string;
  page?: number;
  limit?: number;
  search?: string;
  gradeId?: string;
  isGovRegistered?: string;
  activeOnly?: 'true' | 'false';
  approvalStatus?: string;
  signal?: AbortSignal;
}

export interface NurseryMasterDataQuery {
  page?: number;
  limit?: number;
  search?: string;
  activeOnly?: 'true' | 'false';
  categoryId?: string;
  cropId?: string;
  signal?: AbortSignal;
}

interface UploadResponse {
  url?: string;
  urls?: string[];
  data?: { url?: string } | string[];
}

function normalizeEndpoint(endpoint: string): string {
  return endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
}

function extractUploadedUrl(json: UploadResponse | null | undefined): string {
  if (!json) return '';
  if (typeof json.url === 'string' && json.url) return json.url;
  if (Array.isArray(json.urls) && typeof json.urls[0] === 'string') return json.urls[0];
  if (Array.isArray(json.data) && typeof json.data[0] === 'string') return json.data[0];
  if (json.data && !Array.isArray(json.data) && typeof json.data.url === 'string') {
    return json.data.url;
  }
  return '';
}

export const nurseryService = {
  async uploadPublicPhotos(files: File[]): Promise<string[]> {
    const formData = new FormData();
    for (const file of files) {
      formData.append('image', file);
      formData.append('images', file);
    }

    try {
      const json = await apiClient.post<UploadResponse>('/nurseries/upload-image', formData, { auth: true });
      const urls = json?.urls ?? extractList<string>(json);
      if (urls.length > 0) return urls;
      const url = extractUploadedUrl(json);
      if (url) return [url];
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
    }

    const json = await apiClient.post<UploadResponse>('/upload/image', formData, { auth: true });
    const url = extractUploadedUrl(json);
    if (url) return [url];
    throw new Error('Image upload failed. Please verify format and size.');
  },

  getBySlugOrId(identifier: string): Promise<NurseryItem> {
    const id = encodeURIComponent(identifier);
    return getEntityWithFallback<NurseryItem>([`/nurseries/slug/${id}`, `/nurseries/${id}`], { auth: true });
  },

  async getFormOptions(signal?: AbortSignal): Promise<FormDropdownOptions | null> {
    const json = await apiClient.get<{ data?: FormDropdownOptions }>('/nurseries/form-options', {
      signal,
    });
    return json?.data ?? null;
  },

  async getNurseries(query: NurseryListQuery = {}): Promise<{
    items: NurseryItem[];
    pagination: PaginationMeta;
  }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 12;
    const json = await apiClient.get<unknown>('/nurseries', {
      auth: Boolean(params.publicOnly || params.userId),
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
        district: params.district,
        dsd: params.dsd,
        categoryId: params.categoryId,
        cropId: params.cropId,
        varietyId: params.varietyId,
        publicOnly: params.publicOnly,
        userId: params.userId,
        gradeId: params.gradeId || undefined,
        isGovRegistered: params.isGovRegistered !== '' ? params.isGovRegistered : undefined,
        activeOnly: params.activeOnly,
        approvalStatus: params.approvalStatus || 'ALL',
      },
      signal,
    });
    const items = extractList<NurseryItem>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveNursery(
    payload: Record<string, unknown>,
    editingId?: string | null
  ): Promise<unknown> {
    if (editingId) {
      return apiClient.put<unknown>(`/nurseries/${editingId}`, payload, { auth: true });
    }
    return apiClient.post<unknown>('/nurseries', payload, { auth: true });
  },

  async toggleNurseryStatus(id: string): Promise<void> {
    await apiClient.patch<unknown>(`/nurseries/${id}/toggle-status`, undefined, { auth: true });
  },

  async deleteNursery(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/nurseries/${id}`, { auth: true });
  },

  async updateApprovalStatus(
    id: string,
    newStatus: string,
    rejectionReason?: string | null
  ): Promise<void> {
    if (newStatus === 'APPROVED') {
      await apiClient.patch<unknown>(`/nurseries/${id}/approve`, {}, { auth: true });
    } else if (newStatus === 'REJECTED') {
      await apiClient.patch<unknown>(
        `/nurseries/${id}/reject`,
        { rejectionReason },
        { auth: true }
      );
    } else {
      await apiClient.patch<unknown>(
        `/nurseries/${id}`,
        { approvalStatus: 'PENDING', rejectionReason: null },
        { auth: true }
      );
    }
  },

  async uploadImages(files: File[]): Promise<string[]> {
    const uploadFormData = new FormData();
    files.forEach((file) => uploadFormData.append('images', file));

    let backendError = '';
    try {
      const json = await apiClient.post<UploadResponse>(
        '/nurseries/upload-images',
        uploadFormData,
        { auth: true }
      );
      if (json?.urls && Array.isArray(json.urls)) {
        return json.urls;
      }
    } catch (err) {
      if (err instanceof ApiError) {
        backendError = err.message;
      } else if (err instanceof Error) {
        backendError = err.message;
      }
    }

    // Fallback: sequential single upload to /upload/image
    const fallbackUrls: string[] = [];
    for (const file of files) {
      const singleData = new FormData();
      singleData.append('image', file);
      try {
        const sJson = await apiClient.post<UploadResponse>('/upload/image', singleData, {
          auth: true,
        });
        if (sJson?.url) {
          fallbackUrls.push(sJson.url);
        }
      } catch (err) {
        if (err instanceof ApiError && err.message) {
          backendError = err.message;
        }
      }
    }

    if (fallbackUrls.length > 0) {
      return fallbackUrls;
    }

    throw new Error(
      backendError ||
        'Failed to upload image(s). Please verify file format and size (max 50MB).'
    );
  },

  async uploadFastPhoto(file: File): Promise<string> {
    const uploadFormData = new FormData();
    uploadFormData.append('image', file);
    uploadFormData.append('images', file);

    let uploadedUrl = '';

    // Try /nurseries/upload-image first
    try {
      const json = await apiClient.post<UploadResponse>(
        '/nurseries/upload-image',
        uploadFormData,
        { auth: true }
      );
      uploadedUrl = extractUploadedUrl(json);
    } catch (err) {
      console.warn('Nursery direct upload failed, trying general upload:', err);
    }

    // Fallback to /upload/image
    if (!uploadedUrl) {
      try {
        const fJson = await apiClient.post<UploadResponse>('/upload/image', uploadFormData, {
          auth: true,
        });
        uploadedUrl = extractUploadedUrl(fJson);
      } catch {
        // Handled below when uploadedUrl remains empty
      }
    }

    if (uploadedUrl) {
      return uploadedUrl;
    }

    throw new Error('Failed to upload plant photo. Please check format and network connection.');
  },

  async getMasterData(
    endpoint: string,
    query: NurseryMasterDataQuery = {}
  ): Promise<{ items: AssociateOption[]; pagination: PaginationMeta }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>(normalizeEndpoint(endpoint), {
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
        activeOnly: params.activeOnly,
        categoryId: params.categoryId || undefined,
        cropId: params.cropId || undefined,
      },
      signal,
    });
    const items = extractList<AssociateOption>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveMasterData(
    endpoint: string,
    payload: Record<string, unknown>,
    editingId?: string | null
  ): Promise<AssociateOption> {
    const path = normalizeEndpoint(endpoint);
    const json = editingId
      ? await apiClient.put<{ data?: AssociateOption } | AssociateOption>(
          `${path}/${editingId}`,
          payload,
          { auth: true }
        )
      : await apiClient.post<{ data?: AssociateOption } | AssociateOption>(path, payload, {
          auth: true,
        });
    if (json && typeof json === 'object' && 'data' in json && json.data) {
      return json.data;
    }
    return json as AssociateOption;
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
