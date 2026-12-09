import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface ShortCourseSubject {
  id: string;
  slug: string;
  activeState: boolean;
  nameSi: string;
  nameEn: string;
  descriptionSi?: string | null;
  descriptionEn?: string | null;
  _count?: { shortCourses: number };
}

export interface ShortCourseCenter {
  mapUrl?: string | null;
  id: string;
  slug: string;
  activeState: boolean;
  nameSi: string;
  nameEn: string;
  addressSi?: string | null;
  addressEn?: string | null;
  district?: string | null;
  phone?: string | null;
  email?: string | null;
  _count?: { shortCourses: number };
}

export interface ShortCourseTrainer {
  phone?: string | null;
  email?: string | null;
  id: string;
  slug: string;
  activeState: boolean;
  nameSi: string;
  nameEn: string;
  positionSi?: string | null;
  positionEn?: string | null;
  _count?: { shortCourses: number };
}

export interface ShortCourse {
  id: string;
  slug: string;
  activeState: boolean;
  institutionType?: string;
  institutionTypeSi?: string;
  institutionTypeEn?: string;
  titleSi: string;
  titleEn: string;
  overviewSi?: string | null;
  overviewEn?: string | null;
  duration?: string | null;
  fee?: string | null;
  district?: string | null;
  imageUrl?: string | null;
  eligibilitySi: string[];
  eligibilityEn: string[];
  benefitsSi: string[];
  benefitsEn: string[];
  syllabusModulesSi: string[];
  syllabusModulesEn: string[];
  schedule?: string | null;
  closingDate?: string | null;
  expiryDate?: string | null;
  detailedDescriptionSi?: string | null;
  detailedDescriptionEn?: string | null;
  onlineAppUrl?: string | null;
  whatsappNumber?: string | null;
  pdfLink?: string | null;
  shortCourseSubjectId: string;
  shortCourseCenterId: string;
  shortCourseTrainerId?: string | null;
  shortCourseSubject?: ShortCourseSubject;
  shortCourseCenter?: ShortCourseCenter;
  shortCourseTrainer?: ShortCourseTrainer | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ShortCourseStats {
  total: number;
  active: number;
  inactive: number;
  closingSoon: number;
}

export interface AdminShortCourseQuery {
  page?: number;
  limit?: number;
  search?: string;
  subjectId?: string;
  centerId?: string;
  trainerId?: string;
  district?: string;
  activeState?: boolean;
  institutionType?: string;
  signal?: AbortSignal;
}

export const shortCourseService = {
  async getPublicTrainers(): Promise<ShortCourseTrainer[]> {
    const json = await apiClient.get('/short-courses/trainers', { params: { limit: 100 } });
    return extractList<ShortCourseTrainer>(json);
  },

  async getPublicCenters(): Promise<ShortCourseCenter[]> {
    const json = await apiClient.get('/short-courses/centers', { params: { limit: 100 } });
    return extractList<ShortCourseCenter>(json);
  },

  async getPublicSubjects(): Promise<ShortCourseSubject[]> {
    const json = await apiClient.get('/short-courses/subjects', { params: { limit: 100 } });
    return extractList<ShortCourseSubject>(json);
  },

  async getPublicCourses(params: {
    page: number;
    limit: number;
    subject?: string;
    district?: string;
    center?: string;
    trainer?: string;
    search?: string;
  }) {
    const json = await apiClient.get<unknown>('/short-courses', { params });
    const items = extractList<ShortCourse>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit) };
  },

  getBySlug(slug: string): Promise<ShortCourse> {
    return getEntity<ShortCourse>(`/short-courses/slug/${encodeURIComponent(slug)}`);
  },

  async getDropdownLookups(signal?: AbortSignal): Promise<{
    subjects: ShortCourseSubject[];
    centers: ShortCourseCenter[];
    trainers: ShortCourseTrainer[];
  }> {
    const [subRes, cenRes, trnRes] = await Promise.all([
      apiClient.get<unknown>('/short-courses/subjects', {
        auth: true,
        params: { all: true, limit: 100 },
        signal,
      }),
      apiClient.get<unknown>('/short-courses/centers', {
        auth: true,
        params: { all: true, limit: 100 },
        signal,
      }),
      apiClient.get<unknown>('/short-courses/trainers', {
        auth: true,
        params: { all: true, limit: 100 },
        signal,
      }),
    ]);

    return {
      subjects: extractList<ShortCourseSubject>(subRes),
      centers: extractList<ShortCourseCenter>(cenRes),
      trainers: extractList<ShortCourseTrainer>(trnRes),
    };
  },

  async getAdminCourses(query: AdminShortCourseQuery = {}): Promise<{
    items: ShortCourse[];
    pagination: PaginationMeta;
    stats?: ShortCourseStats;
  }> {
    const { signal, ...params } = query;
    const json = await apiClient.get<{ stats?: ShortCourseStats }>('/short-courses/admin/all', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        search: params.search?.trim() || undefined,
        subjectId: params.subjectId && params.subjectId !== 'all' ? params.subjectId : undefined,
        centerId: params.centerId && params.centerId !== 'all' ? params.centerId : undefined,
        trainerId: params.trainerId && params.trainerId !== 'all' ? params.trainerId : undefined,
        district: params.district && params.district !== 'all' ? params.district : undefined,
        activeState: params.activeState !== undefined ? String(params.activeState) : undefined,
        institutionType:
          params.institutionType && params.institutionType !== 'all'
            ? params.institutionType
            : undefined,
      },
      signal,
    });
    const items = extractList<ShortCourse>(json);
    const pagination = extractPagination(json, items.length, params.limit ?? 10);
    return { items, pagination, stats: json.stats };
  },

  async saveCourse(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/short-courses/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/short-courses', formData, { auth: true });
    }
  },

  async toggleCourseStatus(courseId: string, activeState: boolean): Promise<void> {
    await apiClient.patch<unknown>(
      `/short-courses/${courseId}/status`,
      { activeState },
      { auth: true }
    );
  },

  async deleteCourse(courseId: string): Promise<void> {
    await apiClient.delete<unknown>(`/short-courses/${courseId}`, { auth: true });
  },

  async getSubjects(
    page = 1,
    search?: string,
    signal?: AbortSignal
  ): Promise<{ items: ShortCourseSubject[]; pagination: PaginationMeta }> {
    const json = await apiClient.get<unknown>('/short-courses/subjects', {
      auth: true,
      params: { all: true, page, limit: 10, search: search?.trim() || undefined },
      signal,
    });
    const items = extractList<ShortCourseSubject>(json);
    return { items, pagination: extractPagination(json, items.length, 10) };
  },

  async saveSubject(payload: Record<string, unknown>, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/short-courses/subjects/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/short-courses/subjects', payload, { auth: true });
    }
  },

  async deleteSubject(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/short-courses/subjects/${id}`, { auth: true });
  },

  async getCenters(
    page = 1,
    search?: string,
    district?: string,
    signal?: AbortSignal
  ): Promise<{ items: ShortCourseCenter[]; pagination: PaginationMeta }> {
    const json = await apiClient.get<unknown>('/short-courses/centers', {
      auth: true,
      params: {
        all: true,
        page,
        limit: 10,
        search: search?.trim() || undefined,
        district: district && district !== 'all' ? district : undefined,
      },
      signal,
    });
    const items = extractList<ShortCourseCenter>(json);
    return { items, pagination: extractPagination(json, items.length, 10) };
  },

  async saveCenter(payload: Record<string, unknown>, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/short-courses/centers/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/short-courses/centers', payload, { auth: true });
    }
  },

  async deleteCenter(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/short-courses/centers/${id}`, { auth: true });
  },

  async getTrainers(
    page = 1,
    search?: string,
    signal?: AbortSignal
  ): Promise<{ items: ShortCourseTrainer[]; pagination: PaginationMeta }> {
    const json = await apiClient.get<unknown>('/short-courses/trainers', {
      auth: true,
      params: { all: true, page, limit: 10, search: search?.trim() || undefined },
      signal,
    });
    const items = extractList<ShortCourseTrainer>(json);
    return { items, pagination: extractPagination(json, items.length, 10) };
  },

  async saveTrainer(payload: Record<string, unknown>, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/short-courses/trainers/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/short-courses/trainers', payload, { auth: true });
    }
  },

  async deleteTrainer(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/short-courses/trainers/${id}`, { auth: true });
  },
};
