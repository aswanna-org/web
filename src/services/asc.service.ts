import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface AscPositionItem {
  id: string;
  title: string;
  titleSi?: string | null;
  code?: string | null;
  order?: number;
  createdAt?: string;
  _count?: {
    officers?: number;
    ascOfficers?: number;
  };
}

export interface AscDepartmentItem {
  id: string;
  name: string;
  nameSi?: string | null;
  code?: string | null;
  order?: number;
  createdAt?: string;
  _count?: {
    officers?: number;
    ascOfficers?: number;
  };
}

export interface AscOfficerItem {
  id?: string;
  name: string;
  nameSi?: string;
  position: string;
  positionSi?: string;
  departmentId?: string;
  departmentName?: string;
  departmentNameSi?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  gender?: 'MALE' | 'FEMALE' | string;
  isPrimary?: boolean;
  order?: number;
  positionId?: string;
}

export interface GNDivision {
  id?: string;
  serialNo: string;
  divisionCode: string;
  divisionName: string;
  arpaOfficerName: string;
  contactNumber: string;
}

export interface ASC {
  id: string;
  ascId: string;
  name: string;
  nameSi?: string;
  province: string;
  district: string;
  officePhone?: string;
  mobilePhone?: string;
  email?: string;
  address?: string;
  addressSi?: string;
  googleMapsUrl?: string;
  officerInCharge?: string;
  officerInChargeSi?: string;
  officerDesignation?: string;
  officerDesignationSi?: string;
  officers?: AscOfficerItem[];
  additionalOfficers?: AscOfficerItem[] | string;
  specialNote?: string;
  specialNoteSi?: string;
  gnDivisions?: GNDivision[];
}

export interface AscListQuery {
  page?: number;
  limit?: number;
  search?: string;
  province?: string;
  district?: string;
  auth?: boolean;
  signal?: AbortSignal;
}

export interface AscPositionPayload {
  title: string;
  titleSi: string | null;
  code: string | null;
  order: number;
}

export interface AscDepartmentPayload {
  name: string;
  nameSi: string | null;
  code: string | null;
  order: number;
}

export const ascService = {
  getStats(): Promise<Record<string, number>> {
    return getEntity<Record<string, number>>('/asc/stats');
  },

  getById(id: string): Promise<ASC> {
    return getEntity<ASC>(`/asc/${encodeURIComponent(id)}`);
  },

  async getAscs(query: AscListQuery = {}): Promise<{
    items: ASC[];
    pagination: PaginationMeta;
  }> {
    const { signal, auth = true, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>('/asc', {
      auth,
      params: {
        page: params.page ?? 1,
        limit,
        search: params.search || undefined,
        province: params.province || undefined,
        district: params.district || undefined,
      },
      signal,
    });
    const items = extractList<ASC>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveAsc(payload: Record<string, unknown>, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/asc/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/asc', payload, { auth: true });
    }
  },

  async deleteAsc(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/asc/${id}`, { auth: true });
  },

  async getPositions(signal?: AbortSignal): Promise<AscPositionItem[]> {
    const json = await apiClient.get<unknown>('/asc-positions', { signal });
    return extractList<AscPositionItem>(json);
  },

  async savePosition(payload: AscPositionPayload, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/asc-positions/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/asc-positions', payload, { auth: true });
    }
  },

  async deletePosition(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/asc-positions/${id}`, { auth: true });
  },

  async getDepartments(signal?: AbortSignal): Promise<AscDepartmentItem[]> {
    const json = await apiClient.get<unknown>('/asc-departments', { signal });
    return extractList<AscDepartmentItem>(json);
  },

  async saveDepartment(payload: AscDepartmentPayload, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/asc-departments/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/asc-departments', payload, { auth: true });
    }
  },

  async deleteDepartment(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/asc-departments/${id}`, { auth: true });
  },

  async uploadOfficerAvatar(formData: FormData): Promise<{ url: string }> {
    return apiClient.post<{ url: string }>('/upload/officer-avatar', formData, { auth: true });
  },
};
