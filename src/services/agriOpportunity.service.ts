import {
  apiClient,
  ApiError,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';
import type {
  AgriOpportunityItem,
  AgriOpportunityFormOptions,
  AgriOpportunityLookupItem,
  AgriOpportunityApplicationItem,
  AgriOpportunityApplicationStatus,
} from '../admin/components/agriTrainingOpportunity/types';

export type {
  AgriOpportunityItem,
  AgriOpportunityFormOptions,
  AgriOpportunityLookupItem,
  AgriOpportunityApplicationItem,
  AgriOpportunityApplicationStatus,
};

export interface AgriOpportunityStats {
  pendingApproval?: number;
}

export interface AgriOpportunityApplicationStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface SlugCheckResponse {
  available: boolean;
  message?: string;
  error?: string;
}

export interface AdminAgriOpportunityQuery {
  page?: number;
  limit?: number;
  search?: string;
  sectorId?: string;
  fieldId?: string;
  district?: string;
  isNaitaApproved?: string;
  isActive?: string;
  approvalStatus?: string;
  signal?: AbortSignal;
}

export interface AdminAgriOpportunityApplicationQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  opportunityId?: string;
  signal?: AbortSignal;
}

export function getAgriOpportunityErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.payload && typeof err.payload === 'object') {
      const rec = err.payload as Record<string, unknown>;
      if (typeof rec.error === 'string' && rec.error.trim()) return rec.error;
      if (typeof rec.details === 'string' && rec.details.trim()) return rec.details;
      if (typeof rec.message === 'string' && rec.message.trim()) return rec.message;
    }
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function normalizeEndpoint(endpoint: string): string {
  return endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
}

export const agriOpportunityService = {
  async getFormOptions(signal?: AbortSignal): Promise<AgriOpportunityFormOptions> {
    const json = await apiClient.get<{ data?: Partial<AgriOpportunityFormOptions> } & Partial<AgriOpportunityFormOptions>>(
      '/agri-training-opportunities/form-options',
      { signal }
    );
    const data = json?.data || json || {};
    return {
      sectors: Array.isArray(data.sectors) ? data.sectors : [],
      fields: Array.isArray(data.fields) ? data.fields : [],
      durations: Array.isArray(data.durations) ? data.durations : [],
      accommodations: Array.isArray(data.accommodations) ? data.accommodations : [],
      qualifications: Array.isArray(data.qualifications) ? data.qualifications : [],
    };
  },

  async getOpportunities(query: AdminAgriOpportunityQuery = {}): Promise<{
    items: AgriOpportunityItem[];
    pagination: PaginationMeta;
    stats?: AgriOpportunityStats;
  }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<{ stats?: AgriOpportunityStats }>(
      '/agri-training-opportunities',
      {
        auth: true,
        params: {
          page: params.page ?? 1,
          limit,
          search: params.search?.trim() || undefined,
          sectorId: params.sectorId && params.sectorId !== 'all' ? params.sectorId : undefined,
          fieldId: params.fieldId && params.fieldId !== 'all' ? params.fieldId : undefined,
          district: params.district && params.district !== 'all' ? params.district : undefined,
          isNaitaApproved:
            params.isNaitaApproved && params.isNaitaApproved !== 'all'
              ? params.isNaitaApproved
              : undefined,
          isActive: params.isActive && params.isActive !== 'all' ? params.isActive : undefined,
          approvalStatus:
            params.approvalStatus && params.approvalStatus !== 'all'
              ? params.approvalStatus
              : 'ALL',
        },
        signal,
      }
    );
    const items = extractList<AgriOpportunityItem>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination, stats: json?.stats };
  },

  async checkSlug(
    slug: string,
    excludeId?: string,
    signal?: AbortSignal
  ): Promise<SlugCheckResponse> {
    return apiClient.get<SlugCheckResponse>('/agri-training-opportunities/check-slug', {
      params: { slug, excludeId },
      signal,
    });
  },

  async checkLookupSlug(
    type: string,
    slug: string,
    excludeId?: string,
    signal?: AbortSignal
  ): Promise<SlugCheckResponse> {
    return apiClient.get<SlugCheckResponse>('/agri-training-opportunities/check-lookup-slug', {
      params: { type, slug, excludeId },
      signal,
    });
  },

  async uploadImage(file: File, kind: 'cover' | 'logo'): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append(kind === 'cover' ? 'coverPhoto' : 'logo', file);
    const endpoint =
      kind === 'cover'
        ? '/agri-training-opportunities/upload-cover'
        : '/agri-training-opportunities/upload-logo';

    const json = await apiClient.post<{ fileUrl?: string }>(endpoint, formData, { auth: true });
    return { fileUrl: json?.fileUrl || '' };
  },

  async uploadDocument(file: File): Promise<{ pdfUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const json = await apiClient.post<{ pdfUrl?: string; fileUrl?: string }>(
      '/agri-training-opportunities/upload-document',
      formData,
      { auth: true }
    );
    return { pdfUrl: json?.pdfUrl || json?.fileUrl || '' };
  },

  async saveOpportunity(
    payload: Record<string, unknown>,
    editingId?: string | null
  ): Promise<{ data?: AgriOpportunityItem; message?: string }> {
    if (editingId) {
      return apiClient.put<{ data?: AgriOpportunityItem; message?: string }>(
        `/agri-training-opportunities/${editingId}`,
        payload,
        { auth: true }
      );
    }
    return apiClient.post<{ data?: AgriOpportunityItem; message?: string }>(
      '/agri-training-opportunities',
      payload,
      { auth: true }
    );
  },

  async updateApproval(
    id: string,
    approvalStatus: 'APPROVED' | 'REJECTED' | 'PENDING',
    rejectionReason?: string
  ): Promise<{ message?: string }> {
    return apiClient.patch<{ message?: string }>(
      `/agri-training-opportunities/${id}/approval`,
      {
        approvalStatus,
        ...(rejectionReason !== undefined ? { rejectionReason } : {}),
      },
      { auth: true }
    );
  },

  async toggleStatus(id: string, isActive: boolean): Promise<{ message?: string }> {
    return apiClient.patch<{ message?: string }>(
      `/agri-training-opportunities/${id}/status`,
      { isActive },
      { auth: true }
    );
  },

  async deleteOpportunity(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/agri-training-opportunities/${id}`, { auth: true });
  },

  async getLookups(
    endpoint: string,
    search?: string,
    signal?: AbortSignal
  ): Promise<AgriOpportunityLookupItem[]> {
    const json = await apiClient.get<unknown>(normalizeEndpoint(endpoint), {
      params: { search: search?.trim() || undefined },
      signal,
    });
    return extractList<AgriOpportunityLookupItem>(json);
  },

  async saveLookup(
    endpoint: string,
    payload: { nameEn: string; nameSi: string; slug: string },
    editingId?: string | null
  ): Promise<AgriOpportunityLookupItem> {
    const path = normalizeEndpoint(endpoint);
    const json = editingId
      ? await apiClient.put<{ data?: AgriOpportunityLookupItem }>(
          `${path}/${editingId}`,
          payload,
          { auth: true }
        )
      : await apiClient.post<{ data?: AgriOpportunityLookupItem }>(path, payload, { auth: true });

    return json?.data ?? (json as unknown as AgriOpportunityLookupItem);
  },

  async deleteLookup(endpoint: string, id: string): Promise<void> {
    await apiClient.delete<unknown>(`${normalizeEndpoint(endpoint)}/${id}`, { auth: true });
  },

  async getApplications(query: AdminAgriOpportunityApplicationQuery = {}): Promise<{
    items: AgriOpportunityApplicationItem[];
    pagination: PaginationMeta;
    stats?: AgriOpportunityApplicationStats;
  }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<{ stats?: AgriOpportunityApplicationStats }>(
      '/agri-training-opportunity-applications',
      {
        auth: true,
        params: {
          page: params.page,
          limit,
          search: params.search?.trim() || undefined,
          status: params.status && params.status !== 'ALL' ? params.status : undefined,
          opportunityId:
            params.opportunityId && params.opportunityId !== 'all'
              ? params.opportunityId
              : undefined,
        },
        signal,
      }
    );
    const items = extractList<AgriOpportunityApplicationItem>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination, stats: json?.stats };
  },

  async updateApplicationStatus(
    id: string,
    status: AgriOpportunityApplicationStatus,
    adminNote?: string | null
  ): Promise<{ data: AgriOpportunityApplicationItem; message?: string }> {
    const json = await apiClient.patch<{
      data?: AgriOpportunityApplicationItem;
      message?: string;
    }>(
      `/agri-training-opportunity-applications/${id}/status`,
      {
        status,
        ...(adminNote !== undefined ? { adminNote } : {}),
      },
      { auth: true }
    );
    return {
      data: json?.data ?? (json as unknown as AgriOpportunityApplicationItem),
      message: json?.message,
    };
  },

  async deleteApplication(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/agri-training-opportunity-applications/${id}`, {
      auth: true,
    });
  },
};
