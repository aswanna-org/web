import {
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface PlantLookup {
  id: string;
  name: string;
  nameSi?: string;
}

export interface PlantFilters {
  climaticZones: PlantLookup[];
  soilTypes: PlantLookup[];
  harvestTimes: PlantLookup[];
}

export interface Plant {
  id: string;
  name: string;
  sinhalaName?: string;
  slug: string;
  description?: string;
  sinhalaDescription?: string;
  climaticZoneId?: string;
  soilTypeId?: string;
  harvestTimeId?: string;
  image?: string;
  climaticZone?: PlantLookup;
  soilType?: PlantLookup;
  harvestTime?: PlantLookup;
}

export interface PlantPayload {
  name: string;
  sinhalaName?: string;
  description?: string;
  sinhalaDescription?: string;
  climaticZoneId?: string;
  soilTypeId?: string;
  harvestTimeId?: string;
  image?: string;
}

export interface PlantQuery {
  page?: number;
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}

export const plantService = {
  async getPlants(query: PlantQuery = {}): Promise<{
    items: Plant[];
    pagination: PaginationMeta;
    filters?: PlantFilters;
  }> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<{ filters?: PlantFilters }>('/plants', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
      },
      signal,
    });
    const items = extractList<Plant>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination, filters: json?.filters };
  },

  async savePlant(payload: PlantPayload, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/plants/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/plants', payload, { auth: true });
    }
  },

  async deletePlant(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/plants/${id}`, { auth: true });
  },
};
