import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface MarketplaceImage {
  id: string;
  imageUrl: string;
  isPrimary: boolean;
  slug: string;
  activeState: boolean;
}

export interface MarketplaceCategory {
  id: string;
  nameEn: string;
  nameSi: string;
  slug: string;
  imageUrl?: string | null;
  activeState: boolean;
  _count?: { marketplaces: number };
}

export interface Marketplace {
  id: string;
  slug: string;
  titleEn: string;
  titleSi: string;
  districtEn: string;
  districtSi: string;
  locationEn?: string | null;
  locationSi?: string | null;
  priceEn?: string | null;
  priceSi?: string | null;
  phoneNumber?: string | null;
  ownerNameEn?: string | null;
  ownerNameSi?: string | null;
  descriptionEn?: string | null;
  descriptionSi?: string | null;
  activeState: boolean;
  isPublished: boolean;
  categoryId: string;
  createdAt: string;
  updatedAt?: string;
  category?: {
    id: string;
    nameEn: string;
    nameSi: string;
    slug: string;
    imageUrl?: string | null;
  };
  user?: {
    id: string;
    name: string;
    email: string;
    avatar?: string | null;
    role: string;
  } | null;
  images?: MarketplaceImage[];
}

export interface AdminMarketplaceQuery {
  page?: number;
  limit?: number;
  activeOnly?: boolean;
  search?: string;
  categoryId?: string;
  districtEn?: string;
  isPublished?: boolean;
  signal?: AbortSignal;
}

export interface MarketplaceListResult {
  items: Marketplace[];
  pagination: PaginationMeta;
}

export interface MarketplaceStats {
  total: number;
  published: number;
  pending: number;
}

export const marketplaceService = {
  async getPublicListings(params: {
    page: number;
    limit: number;
    categorySlug?: string;
    search?: string;
    districtEn?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    const json = await apiClient.get<unknown>('/marketplace', { params: { ...params, activeOnly: true, isPublished: true } });
    const items = extractList<Marketplace>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit) };
  },

  getBySlug(slug: string): Promise<Marketplace> {
    return getEntity<Marketplace>(`/marketplace/id-or-slug/${encodeURIComponent(slug)}`, { auth: true });
  },

  async getCategories(signal?: AbortSignal, activeOnly = false): Promise<MarketplaceCategory[]> {
    const json = await apiClient.get<unknown>('/marketplace/categories', {
      auth: !activeOnly,
      params: activeOnly ? { activeOnly } : undefined,
      signal,
    });
    return extractList<MarketplaceCategory>(json);
  },

  async getListings(query: AdminMarketplaceQuery = {}): Promise<MarketplaceListResult> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 12;
    const json = await apiClient.get<unknown>('/marketplace', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit,
        activeOnly: params.activeOnly !== undefined ? String(params.activeOnly) : 'false',
        search: params.search?.trim() || undefined,
        categoryId:
          params.categoryId && params.categoryId !== 'ALL' ? params.categoryId : undefined,
        districtEn:
          params.districtEn && params.districtEn !== 'ALL' ? params.districtEn : undefined,
        isPublished:
          params.isPublished !== undefined ? String(params.isPublished) : undefined,
      },
      signal,
    });
    const items = extractList<Marketplace>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async getOverallStats(signal?: AbortSignal): Promise<MarketplaceStats> {
    const [allRes, pendingRes] = await Promise.all([
      apiClient.get<unknown>('/marketplace', {
        auth: true,
        params: { limit: 1, activeOnly: 'false' },
        signal,
      }),
      apiClient.get<unknown>('/marketplace', {
        auth: true,
        params: { limit: 1, activeOnly: 'false', isPublished: 'false' },
        signal,
      }),
    ]);

    const allItems = extractList<Marketplace>(allRes);
    const pendingItems = extractList<Marketplace>(pendingRes);
    const total = extractPagination(allRes, allItems.length, 1).total;
    const pending = extractPagination(pendingRes, pendingItems.length, 1).total;
    const published = Math.max(0, total - pending);

    return { total, published, pending };
  },

  async saveListing(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/marketplace/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/marketplace', formData, { auth: true });
    }
  },

  async togglePublish(id: string, isPublished: boolean): Promise<void> {
    await apiClient.patch<unknown>(
      `/marketplace/${id}/publish`,
      { isPublished },
      { auth: true }
    );
  },

  async toggleStatus(id: string): Promise<void> {
    await apiClient.patch<unknown>(`/marketplace/${id}/status`, undefined, { auth: true });
  },

  async deleteListing(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/marketplace/${id}`, { auth: true });
  },

  async saveCategory(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/marketplace/categories/${editingId}`, formData, {
        auth: true,
      });
    } else {
      await apiClient.post<unknown>('/marketplace/categories', formData, { auth: true });
    }
  },

  async toggleCategoryStatus(id: string): Promise<void> {
    await apiClient.patch<unknown>(`/marketplace/categories/${id}/status`, undefined, {
      auth: true,
    });
  },

  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/marketplace/categories/${id}`, { auth: true });
  },

  async deleteImage(imageId: string): Promise<void> {
    await apiClient.delete<unknown>(`/marketplace/images/${imageId}`, { auth: true });
  },

  async setPrimaryImage(imageId: string): Promise<void> {
    await apiClient.patch<unknown>(`/marketplace/images/${imageId}/primary`, undefined, {
      auth: true,
    });
  },
};
