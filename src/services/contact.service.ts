import {
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export type ContactStatus = 'PENDING' | 'READ' | 'RESPONDED' | 'ARCHIVED';

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  message: string;
  status: ContactStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ContactQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  signal?: AbortSignal;
}

export const contactService = {
  async sendInquiry(payload: Record<string, string>): Promise<void> {
    await apiClient.post('/contacts', payload);
  },

  async getInquiries(query: ContactQuery = {}): Promise<{
    items: ContactInquiry[];
    pagination: PaginationMeta;
    pendingCount?: number;
  }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 12;
    const json = await apiClient.get<{
      meta?: { pendingCount?: number };
      pagination?: { pendingCount?: number };
    }>('/contacts', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
        status: params.status && params.status !== 'ALL' ? params.status : undefined,
      },
      signal,
    });
    const items = extractList<ContactInquiry>(json);
    const pagination = extractPagination(json, items.length, limit);
    const pendingCount = json?.meta?.pendingCount ?? json?.pagination?.pendingCount;
    return { items, pagination, pendingCount };
  },

  async getById(id: string, signal?: AbortSignal): Promise<ContactInquiry> {
    return apiClient.get<ContactInquiry>(`/contacts/${id}`, {
      auth: true,
      signal,
    });
  },

  async updateStatus(id: string, status: string): Promise<ContactInquiry> {
    return apiClient.patch<ContactInquiry>(
      `/contacts/${id}/status`,
      { status },
      { auth: true }
    );
  },

  async deleteInquiry(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/contacts/${id}`, { auth: true });
  },
};
