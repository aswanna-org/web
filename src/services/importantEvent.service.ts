import {
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface ImportantEvent {
  id: string;
  imageUrl: string;
  hyperlink?: string | null;
  startDate: string;
  expiryDate?: string | null;
  activeState: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export const importantEventService = {
  async getAll(signal?: AbortSignal): Promise<{
    items: ImportantEvent[];
    pagination: PaginationMeta;
  }> {
    const json = await apiClient.get<unknown>('/important-events', {
      auth: true,
      signal,
    });
    const items = extractList<ImportantEvent>(json);
    return { items, pagination: extractPagination(json, items.length) };
  },

  async save(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/important-events/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/important-events', formData, { auth: true });
    }
  },

  async toggleStatus(id: string): Promise<void> {
    await apiClient.patch<unknown>(`/important-events/${id}/status`, undefined, {
      auth: true,
      headers: { 'Content-Type': 'application/json' },
    });
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/important-events/${id}`, { auth: true });
  },
};
