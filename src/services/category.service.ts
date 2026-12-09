import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface Category {
  id: string;
  name: string;
  sinhalaName?: string | null;
  slug: string;
  parentId?: string | null;
  order?: number;
  image?: string | null;
  images?: string | string[] | Record<string, string> | null;
  headerImage?: string | null;
  children?: Category[];
}

export interface CategoryDetail extends Category {
  items?: import('./item.service').Item[];
}

export interface CategoryQuery {
  page?: number;
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}

export const categoryService = {
  getBySlug(slug: string): Promise<CategoryDetail> {
    return getEntity<CategoryDetail>(`/categories/${encodeURIComponent(slug)}`);
  },

  async getCategoryTree(signal?: AbortSignal, auth = true): Promise<Category[]> {
    const json = await apiClient.get<unknown>('/categories/tree', {
      auth,
      signal,
    });
    return extractList<Category>(json);
  },

  async getCategories(query: CategoryQuery = {}): Promise<{
    items: Category[];
    pagination: PaginationMeta;
  }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 100;
    const json = await apiClient.get<unknown>('/categories', {
      auth: true,
      params: {
        page: params.page,
        limit,
        search: params.search?.trim() || undefined,
      },
      signal,
    });
    const items = extractList<Category>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveCategory(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/categories/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/categories', formData, { auth: true });
    }
  },

  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/categories/${id}`, { auth: true });
  },
};
