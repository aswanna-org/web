import type { AgriInstitution } from '../data/agriInstitutionsData';
import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';
import type { InstitutionDocument, RegionalCenter } from '../data/agriInstitutionsData';

export type SectorType = 'gov' | 'pvt' | 'intl';

export interface BaseInstitution {
  id: string;
  slug: string;
  sector: string;
  nameSi?: string | null;
  nameEn?: string | null;
  badgeText?: string | null;
  badgeTextSi?: string | null;
  badgeTextEn?: string | null;
  iconClass?: string | null;
  colorTheme?: string | null;
  phone?: string | null;
  shortCode?: string | null;
  email?: string | null;
  officeTime?: string | null;
  officeTimeStart?: string | null;
  officeTimeEnd?: string | null;
  descriptionSi?: string | null;
  descriptionEn?: string | null;
  fullDescriptionSi?: string | null;
  fullDescriptionEn?: string | null;
  website?: string | null;
  facebookUrl?: string | null;
  youtubeUrl?: string | null;
  tiktokUrl?: string | null;
  linkedinUrl?: string | null;
  logoUrl?: string | null;
  order: number;
  isActive: boolean;
  createdAt?: string;

  // Gov specific
  institutionType?: string | null;
  institutionTypeSi?: string | null;
  institutionTypeEn?: string | null;
  ministry?: string | null;
  ministrySi?: string | null;
  ministryEn?: string | null;
  address?: string | null;
  addressSi?: string | null;
  addressEn?: string | null;

  // Pvt specific
  legalEntityType?: string | null;
  legalEntityTypeSi?: string | null;
  legalEntityTypeEn?: string | null;
  parentConglomerate?: string | null;
  parentConglomerateSi?: string | null;
  parentConglomerateEn?: string | null;
  headquartersAddress?: string | null;
  headquartersAddressSi?: string | null;
  headquartersAddressEn?: string | null;

  // Intl specific
  agencyCategory?: string | null;
  agencyCategorySi?: string | null;
  agencyCategoryEn?: string | null;
  globalHQ?: string | null;
  globalHQSi?: string | null;
  globalHQEn?: string | null;
  operatingCountries?: string | null;
  operatingCountriesSi?: string | null;
  operatingCountriesEn?: string | null;
  thematicScope?: string | null;
  thematicScopeSi?: string | null;
  thematicScopeEn?: string | null;
  hasSriLankaOffice?: boolean;
  slOfficeLocation?: string | null;
  slOfficeLocationSi?: string | null;
  slOfficeLocationEn?: string | null;
  slOfficeAddress?: string | null;
  slOfficeAddressSi?: string | null;
  slOfficeAddressEn?: string | null;
  slMissionAddress?: string | null;
  slMissionAddressSi?: string | null;
  slMissionAddressEn?: string | null;

  // Relations
  services?: unknown[];
  productsAndServices?: unknown[];
  interventions?: unknown[];
  regionalCenters?: RegionalCenter[];
  dealersAndShowrooms?: RegionalCenter[];
  projectStations?: RegionalCenter[];
  documents?: InstitutionDocument[];
  catalogues?: InstitutionDocument[];
  reportsAndBriefs?: InstitutionDocument[];
}

export interface InstitutionListQuery {
  page?: number;
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}

export const institutionService = {
  getBySlug(slug: string): Promise<AgriInstitution> {
    return getEntity<AgriInstitution>(`/institutions/slug/${encodeURIComponent(slug)}`);
  },

  async getPublicInstitutions(sector: SectorType, query: InstitutionListQuery & { categoryKey?: string }) {
    const { signal, ...params } = query;
    const json = await apiClient.get<unknown>(`/institutions/${sector}`, { params, signal });
    const items = extractList<AgriInstitution>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit) };
  },

  async getInstitutions(
    sector: SectorType,
    query: InstitutionListQuery = {}
  ): Promise<{
    items: BaseInstitution[];
    pagination: PaginationMeta;
  }> {
    const { signal, page = 1, limit = 12, search } = query;
    const json = await apiClient.get<unknown>(`/institutions/${sector}`, {
      params: {
        page,
        limit,
        search: search?.trim() || undefined,
      },
      signal,
    });
    const items = extractList<BaseInstitution>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveInstitution(
    sector: SectorType,
    formData: FormData,
    editingId?: string | null
  ): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/institutions/${sector}/${editingId}`, formData, {
        auth: true,
      });
    } else {
      await apiClient.post<unknown>(`/institutions/${sector}`, formData, {
        auth: true,
      });
    }
  },

  async deleteInstitution(sector: SectorType, id: string): Promise<void> {
    await apiClient.delete<unknown>(`/institutions/${sector}/${id}`, { auth: true });
  },
};
