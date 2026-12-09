import {
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface Product {
  id: string;
  name: string;
  sinhalaName?: string;
  slug: string;
  description?: string;
  sinhalaDescription?: string;
  price?: number;
  quantity?: number;
  image?: string;
  category?: string;
  categorySinhala?: string;
}

export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}

export const productService = {
  async getProducts(query: ProductQuery = {}): Promise<{
    items: Product[];
    pagination: PaginationMeta;
  }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<{ products?: Product[] }>('/products', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
      },
      signal,
    });
    const list = extractList<Product>(json);
    const items =
      list.length > 0
        ? list
        : json && typeof json === 'object' && Array.isArray(json.products)
        ? json.products
        : [];
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveProduct(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/products/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/products', formData, { auth: true });
    }
  },

  async deleteProduct(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/products/${id}`, { auth: true });
  },
};
