import {
  ApiError,
  getEntityWithFallback,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';
import type {
  AgriLand,
  AgriLandAccessRoad,
  AgriLandBoundaryFencing,
  AgriLandCategory,
  AgriLandCrop,
  AgriLandDealType,
  AgriLandDeedType,
  AgriLandElectricity,
  AgriLandElephantFence,
  AgriLandFarmBuilding,
  AgriLandIrrigationTech,
  AgriLandLocation,
  AgriLandMachineryAccess,
  AgriLandTerrain,
  AgriLandWaterSource,
  AgriLandWildlifeThreat,
} from '../admin/components/agriLand/types';

export interface AgriLandLookups {
  dealTypes: AgriLandDealType[];
  locations: AgriLandLocation[];
  deedTypes: AgriLandDeedType[];
  categories: AgriLandCategory[];
  terrains: AgriLandTerrain[];
  elephantFences: AgriLandElephantFence[];
  wildlifeThreats: AgriLandWildlifeThreat[];
  boundaryFencings: AgriLandBoundaryFencing[];
  farmBuildings: AgriLandFarmBuilding[];
  irrigationTechs: AgriLandIrrigationTech[];
  machineryAccesses: AgriLandMachineryAccess[];
  crops: AgriLandCrop[];
  accessRoads: AgriLandAccessRoad[];
  electricities: AgriLandElectricity[];
  waterSources: AgriLandWaterSource[];
}

export interface AdminAgriLandQuery {
  page?: number;
  limit?: number;
  search?: string;
  dealTypeId?: string;
  locationId?: string;
  landCategoryId?: string;
  isCultivated?: string;
  activeOnly?: boolean;
  approvalStatus?: string;
  signal?: AbortSignal;
}

export interface AgriLandListResult {
  items: AgriLand[];
  pagination: PaginationMeta;
}

export interface AgriLandUploadImageResponse {
  url?: string;
  imageUrl?: string;
  data?: {
    imageUrl?: string;
    url?: string;
  };
}

export interface AgriLandDirectImagePayload {
  agriLandId: string;
  imageUrl: string;
  isPrimary: boolean;
}

export interface AgriLandMasterPayload {
  nameEn: string;
  nameSi: string;
  activeState: boolean;
}

export interface AgriLandLocationPayload {
  provinceEn: string;
  provinceSi: string;
  districtEn: string;
  districtSi: string;
  divisionalSecretariatEn: string | null;
  divisionalSecretariatSi: string | null;
  gramaNiladhariDivisionEn: string | null;
  gramaNiladhariDivisionSi: string | null;
  activeState: boolean;
}

interface PublicAgriLandQuery {
  page: number;
  limit: number;
  search?: string;
  dealTypeId?: string;
  district?: string;
  dsd?: string;
  landCategoryId?: string;
}

export interface LegacyAgriLandType {
  id: string;
  name?: string;
  nameSi?: string;
  slug?: string;
}

interface LegacyAgriLand {
  id: string;
  title: string;
  titleSi?: string | null;
  slug?: string;
  description?: string | null;
  descriptionSi?: string | null;
  location?: string | null;
  locationSi?: string | null;
  size?: string;
  price?: number | string;
  priceFormatted?: string;
  typeId?: string;
  type?: LegacyAgriLandType;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
  contactNumber?: string;
}

type PublicAgriLand = Omit<Partial<AgriLand>, 'location' | 'titleSi' | 'id'> &
  Omit<Partial<LegacyAgriLand>, 'location'> & {
    id: string;
    location?: AgriLandLocation | string | null;
    provinceSi?: string;
    provinceEn?: string;
    districtSi?: string;
    districtEn?: string;
    divisionalSecretariatSi?: string;
    divisionalSecretariatEn?: string;
    gramaNiladhariDivisionSi?: string;
    gramaNiladhariDivisionEn?: string;
  };

export const agriLandService = {
  async getMyLands(): Promise<AgriLand[]> {
    const json = await apiClient.get('/agri-lands/my/listings', { auth: true });
    return extractList<AgriLand>(json);
  },

  async getPublicLands(params: PublicAgriLandQuery) {
    const json = await apiClient.get<unknown>('/agri-lands', { params: { ...params }, auth: true });
    const items = extractList<AgriLand>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit) };
  },

  async getLegacyLands(params: PublicAgriLandQuery) {
    const json = await apiClient.get<{
      data?: { lands?: LegacyAgriLand[] } | LegacyAgriLand[];
      lands?: LegacyAgriLand[];
      filters?: { types?: LegacyAgriLandType[] };
    }>('/agrolands', { params: { ...params } });
    const lands = Array.isArray(json?.data) ? undefined : json?.data?.lands;
    return {
      items: lands ?? json?.lands ?? extractList<LegacyAgriLand>(json),
      types: json?.filters?.types,
    };
  },

  getBySlugOrId(identifier: string): Promise<PublicAgriLand> {
    const id = encodeURIComponent(identifier);
    return getEntityWithFallback<PublicAgriLand>(
      [`/agri-lands/slug/${id}`, `/agri-lands/${id}`, `/agrolands/${id}`],
      { auth: true }
    );
  },

  async getLookups(signal?: AbortSignal, auth = true, allowPartial = false): Promise<AgriLandLookups> {
    const request = async (endpoint: string): Promise<unknown> => {
      try {
        return await apiClient.get(endpoint, { auth, signal });
      } catch (error) {
        if (allowPartial && error instanceof ApiError) return undefined;
        throw error;
      }
    };
    const [
      dtRes,
      locRes,
      deedRes,
      catRes,
      terrRes,
      efRes,
      wtRes,
      bfRes,
      fbRes,
      itRes,
      maRes,
      crRes,
      arRes,
      elRes,
      wsRes,
    ] = await Promise.all([
      request('/agri-land-deal-types'),
      request('/agri-land-locations'),
      request('/agri-land-deed-types'),
      request('/agri-land-categories'),
      request('/agri-land-terrains'),
      request('/agri-land-elephant-fences'),
      request('/agri-land-wildlife-threats'),
      request('/agri-land-boundary-fencings'),
      request('/agri-land-farm-buildings'),
      request('/agri-land-irrigation-techs'),
      request('/agri-land-machinery-accesses'),
      request('/agri-land-crops'),
      request('/agri-land-access-roads'),
      request('/agri-land-electricities'),
      request('/agri-land-water-sources'),
    ]);

    return {
      dealTypes: extractList<AgriLandDealType>(dtRes),
      locations: extractList<AgriLandLocation>(locRes),
      deedTypes: extractList<AgriLandDeedType>(deedRes),
      categories: extractList<AgriLandCategory>(catRes),
      terrains: extractList<AgriLandTerrain>(terrRes),
      elephantFences: extractList<AgriLandElephantFence>(efRes),
      wildlifeThreats: extractList<AgriLandWildlifeThreat>(wtRes),
      boundaryFencings: extractList<AgriLandBoundaryFencing>(bfRes),
      farmBuildings: extractList<AgriLandFarmBuilding>(fbRes),
      irrigationTechs: extractList<AgriLandIrrigationTech>(itRes),
      machineryAccesses: extractList<AgriLandMachineryAccess>(maRes),
      crops: extractList<AgriLandCrop>(crRes),
      accessRoads: extractList<AgriLandAccessRoad>(arRes),
      electricities: extractList<AgriLandElectricity>(elRes),
      waterSources: extractList<AgriLandWaterSource>(wsRes),
    };
  },

  async getPendingCount(signal?: AbortSignal): Promise<number> {
    const json = await apiClient.get<unknown>('/agri-lands', {
      auth: true,
      params: {
        approvalStatus: 'PENDING',
        activeOnly: 'false',
        limit: 1,
      },
      signal,
    });
    return extractPagination(json, 0, 1).total;
  },

  async getAdminLands(query: AdminAgriLandQuery = {}): Promise<AgriLandListResult> {
    const { signal, ...params } = query;
    const limit = params.limit ?? 12;
    const json = await apiClient.get<unknown>('/agri-lands', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search?.trim() || undefined,
        dealTypeId: params.dealTypeId || undefined,
        locationId: params.locationId || undefined,
        landCategoryId: params.landCategoryId || undefined,
        isCultivated: params.isCultivated || undefined,
        activeOnly: params.activeOnly ? 'true' : 'false',
        approvalStatus: params.approvalStatus || undefined,
      },
      signal,
    });

    const items = extractList<AgriLand>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveLand(payload: Record<string, unknown>, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/agri-lands/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/agri-lands', payload, { auth: true });
    }
  },

  async toggleLandStatus(landId: string): Promise<void> {
    await apiClient.patch<unknown>(`/agri-lands/${landId}/toggle-status`, undefined, {
      auth: true,
    });
  },

  async updateApprovalStatus(
    landId: string,
    approvalStatus: 'APPROVED' | 'REJECTED' | 'PENDING',
    rejectionReason?: string | null
  ): Promise<void> {
    await apiClient.patch<unknown>(
      `/agri-lands/${landId}/approval-status`,
      {
        approvalStatus,
        rejectionReason: rejectionReason || null,
      },
      { auth: true }
    );
  },

  async deleteLand(landId: string): Promise<void> {
    await apiClient.delete<unknown>(`/agri-lands/${landId}`, { auth: true });
  },

  async uploadImage(formData: FormData): Promise<AgriLandUploadImageResponse> {
    return apiClient.post<AgriLandUploadImageResponse>('/agri-land-images/upload', formData, {
      auth: true,
    });
  },

  async addImageByUrl(payload: AgriLandDirectImagePayload): Promise<void> {
    await apiClient.post<unknown>('/agri-land-images', payload, { auth: true });
  },

  async setPrimaryImage(imageId: string): Promise<void> {
    await apiClient.patch<unknown>(`/agri-land-images/${imageId}/set-primary`, undefined, {
      auth: true,
    });
  },

  async deleteImage(imageId: string): Promise<void> {
    await apiClient.delete<unknown>(`/agri-land-images/${imageId}`, { auth: true });
  },

  async getMasterItems<T = Record<string, unknown>>(
    endpoint: string,
    signal?: AbortSignal
  ): Promise<T[]> {
    const json = await apiClient.get<unknown>(endpoint, { auth: true, signal });
    return extractList<T>(json);
  },

  async saveMasterItem(
    endpoint: string,
    payload: AgriLandMasterPayload,
    editingId?: string | null
  ): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`${endpoint}/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>(endpoint, payload, { auth: true });
    }
  },

  async toggleMasterItemStatus(endpoint: string, id: string): Promise<void> {
    await apiClient.patch<unknown>(`${endpoint}/${id}/toggle-status`, undefined, { auth: true });
  },

  async deleteMasterItem(endpoint: string, id: string): Promise<void> {
    await apiClient.delete<unknown>(`${endpoint}/${id}`, { auth: true });
  },

  async saveLocation(
    payload: AgriLandLocationPayload,
    editingId?: string | null
  ): Promise<AgriLandLocation | null> {
    const json = editingId
      ? await apiClient.put<{ data?: AgriLandLocation } & Partial<AgriLandLocation>>(
          `/agri-land-locations/${editingId}`,
          payload,
          { auth: true }
        )
      : await apiClient.post<{ data?: AgriLandLocation } & Partial<AgriLandLocation>>(
          '/agri-land-locations',
          payload,
          { auth: true }
        );

    if (json?.data?.id) return json.data;
    if (json?.id) return json as AgriLandLocation;
    return null;
  },
};
