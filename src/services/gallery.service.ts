import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface GalleryItem {
  id: string;
  title: string;
  sinhalaTitle?: string;
  slug: string;
  type: 'IMAGE' | 'VIDEO';
  url: string;
  images?: string[];
  description?: string;
  sinhalaDescription?: string;
  createdAt: string;
}

export interface GalleryQuery {
  page?: number;
  limit?: number;
  auth?: boolean;
  type?: GalleryItem['type'];
  signal?: AbortSignal;
}

export const galleryService = {
  getBySlug(slug: string): Promise<GalleryItem> {
    return getEntity<GalleryItem>(`/gallery/slug/${encodeURIComponent(slug)}`);
  },

  async getItems(query: GalleryQuery = {}): Promise<{
    items: GalleryItem[];
    pagination: PaginationMeta;
  }> {
    const { signal, auth = true, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>('/gallery', {
      auth,
      params: {
        type: params.type,
        page: params.page ?? 1,
        limit,
      },
      signal,
    });
    const items = extractList<GalleryItem>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveItem(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/gallery/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/gallery', formData, { auth: true });
    }
  },

  async deleteItem(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/gallery/${id}`, { auth: true });
  },
};
