import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface ItemCategory {
  id: string;
  name: string;
}

export interface DistrictShare {
  districtName: string;
  sinhalaDistrictName: string;
  percentage: number;
}

export interface SriLankaAgriData {
  cultivationArea: string;
  sinhalaCultivationArea: string;
  annualProduction: string;
  sinhalaAnnualProduction: string;
  averageYield: string;
  sinhalaAverageYield: string;
  districts: DistrictShare[];
}

export interface GlobalAgriData {
  rank: number;
  countryName: string;
  sinhalaCountryName: string;
  production: string;
  cultivationArea: string;
}

export interface Item {
  id: string;
  name: string;
  sinhalaName?: string;
  slug: string;
  description?: string;
  sinhalaDescription?: string;
  scientificName?: string;
  location?: string;
  sinhalaLocation?: string;
  status?: string;
  highestInTheWorld?: string;
  sinhalaHighestInTheWorld?: string;
  highestInTheWorldUnit?: string;
  images?: string | string[];
  categoryId?: string;
  category?: ItemCategory;
  order?: number;
  slAgriData?: SriLankaAgriData;
  globalAgriData?: GlobalAgriData[];
}

export interface ItemQuery {
  page?: number;
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}

export const itemService = {
  getBySlug(slug: string): Promise<Item> {
    return getEntity<Item>(`/items/slug/${encodeURIComponent(slug)}`);
  },

  async getItems(query: ItemQuery = {}): Promise<{
    items: Item[];
    pagination: PaginationMeta;
  }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>('/items', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
      },
      signal,
    });
    const items = extractList<Item>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveItem(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/items/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/items', formData, { auth: true });
    }
  },

  async deleteItem(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/items/${id}`, { auth: true });
  },
};
