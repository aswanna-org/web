import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface DailyWageSkill {
  id: string;
  name: string;
  nameSi: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
  _count?: { workers: number };
}

export interface DailyWageWorker {
  id: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  dsDivision: string;
  gnDivision: string;
  expectedWage?: string | null;
  experience?: string | null;
  notes?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  isActive: boolean;
  createdAt: string;
  skills: { skill: DailyWageSkill }[];
}

export interface Ministry {
  id: string;
  name: string;
  nameSi?: string | null;
  institutions?: Institution[];
  _count?: { institutions: number };
}

export interface Institution {
  id: string;
  name: string;
  nameSi?: string | null;
  ministryId?: string | null;
  ministry?: Ministry;
  _count?: { jobs: number };
}

export interface JobCategory {
  id: string;
  slug?: string;
  name: string;
  nameSi?: string | null;
  image?: string | null;
  _count?: { jobs: number };
}

export interface SalaryDetail {
  id?: string;
  jobPostId?: string;
  salaryCode?: string | null;
  basicSalary?: string | null;
  basicSalarySi?: string | null;
  salaryScale?: string | null;
  salaryScaleSi?: string | null;
  allowances?: string | null;
  allowancesSi?: string | null;
  salaryDisplay?: string | null;
  salaryDisplaySi?: string | null;
}

export interface EligibilityCriteria {
  id?: string;
  jobPostId?: string;
  ageLimit?: string | null;
  ageLimitSi?: string | null;
  ageRelaxation?: string | null;
  ageRelaxationSi?: string | null;
  qualifications?: string | null;
  qualificationsSi?: string | null;
  basicExperience?: string | null;
  basicExperienceSi?: string | null;
}

export interface SelectionProcedure {
  id?: string;
  jobPostId?: string;
  method?: string | null;
  methodSi?: string | null;
  examDetails?: string | null;
  examDetailsSi?: string | null;
}

export interface ApplicationDetail {
  id?: string;
  jobPostId?: string;
  gazetteNo?: string | null;
  gazetteDate?: string | null;
  examFee?: string | null;
  examFeeSi?: string | null;
  gazetteUrl?: string | null;
  gazetteUrlSi?: string | null;
  specimenAppUrl?: string | null;
  specimenAppUrlSi?: string | null;
  postalAddress?: string | null;
  postalAddressSi?: string | null;
  envelopeMarking?: string | null;
  envelopeMarkingSi?: string | null;
  submissionDetails?: string | null;
  submissionDetailsSi?: string | null;
  applyLink?: string | null;
}

export interface JobPost {
  id: string;
  slug: string;
  designation: string;
  designationSi?: string | null;
  userId?: string | null;
  user?: { id: string; name: string; email: string; role: string } | null;
  jobCategoryId: string;
  jobCategory?: JobCategory;
  institutionId?: string | null;
  institution?: Institution | null;
  serviceCategory?: string | null;
  serviceCategorySi?: string | null;
  jobNature?: string | null;
  jobNatureSi?: string | null;
  serviceConditions?: string | null;
  serviceConditionsSi?: string | null;
  recruitmentType?: string | null;
  recruitmentTypeSi?: string | null;
  companyName?: string | null;
  companyNameSi?: string | null;
  governingMinistry?: string | null;
  governingMinistrySi?: string | null;
  agency?: string | null;
  agencySi?: string | null;
  country?: string | null;
  countrySi?: string | null;
  applyLink?: string | null;
  bannerImage?: string | null;
  expiryDate: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  salaryDetails?: SalaryDetail | null;
  eligibility?: EligibilityCriteria | null;
  selectionProcedure?: SelectionProcedure | null;
  applicationInfo?: ApplicationDetail | null;
}

export interface AdminJobQuery {
  userId?: string;
  page?: number;
  limit?: number;
  approvalStatus?: string;
  jobCategoryId?: string;
  search?: string;
  signal?: AbortSignal;
}

export interface AdminWorkerQuery {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  signal?: AbortSignal;
}

export interface PublicJobOpening {
  id: string;
  slug?: string;
  designation?: string;
  designationSi?: string;
  title?: string;
  sinhalaTitle?: string;
  description?: string;
  sinhalaDescription?: string;
  location?: string;
  sinhalaLocation?: string;
  jobCategory?: { id: string; slug?: string; name: string; nameSi?: string };
  institution?: { id: string; name: string; nameSi?: string; ministry?: { id: string; name: string; nameSi?: string } };
  serviceCategory?: string;
  serviceCategorySi?: string;
  jobNature?: string;
  jobNatureSi?: string;
  serviceConditions?: string;
  serviceConditionsSi?: string;
  recruitmentType?: string;
  recruitmentTypeSi?: string;
  companyName?: string | null;
  companyNameSi?: string | null;
  governingMinistry?: string | null;
  governingMinistrySi?: string | null;
  agency?: string | null;
  agencySi?: string | null;
  country?: string | null;
  countrySi?: string | null;
  applyLink?: string | null;
  bannerImage?: string | null;
  expiryDate?: string;
  salaryDetails?: {
    salaryCode?: string;
    basicSalary?: string;
    basicSalarySi?: string;
    salaryScale?: string;
    salaryScaleSi?: string;
    allowances?: string;
    allowancesSi?: string;
    salaryDisplay?: string;
    salaryDisplaySi?: string;
  };
  eligibility?: {
    ageLimit?: string;
    ageLimitSi?: string;
    ageRelaxation?: string;
    ageRelaxationSi?: string;
    qualifications?: string;
    qualificationsSi?: string;
    basicExperience?: string;
    basicExperienceSi?: string;
  };
  selectionProcedure?: {
    method?: string;
    methodSi?: string;
    examDetails?: string;
    examDetailsSi?: string;
  };
  applicationInfo?: {
    gazetteNo?: string;
    gazetteDate?: string;
    examFee?: string;
    examFeeSi?: string;
    gazetteUrl?: string;
    gazetteUrlSi?: string;
    specimenAppUrl?: string;
    specimenAppUrlSi?: string;
    postalAddress?: string;
    postalAddressSi?: string;
    envelopeMarking?: string;
    envelopeMarkingSi?: string;
    submissionDetails?: string;
    submissionDetailsSi?: string;
    applyLink?: string;
  };
  approvalStatus?: string;
  isActive: boolean;
  createdAt: string;
}

export interface PublicDailyWageWorker {
  id: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  dsDivision: string;
  gnDivision: string;
  expectedWage?: string | null;
  experience?: string | null;
  notes?: string | null;
  status: string;
  isActive: boolean;
  createdAt: string;
  skills: { skill: DailyWageSkill }[];
}

export interface PublicDailyWageSkill {
  id: string;
  name: string;
  nameSi: string;
  order: number;
}

export const careerService = {
  async toggleJobStatus(id: string): Promise<void> {
    await apiClient.patch(`/careers/jobs/${encodeURIComponent(id)}/status`, undefined, { auth: true });
  },

  getOpening(identifier: string): Promise<PublicJobOpening> {
    return getEntity<PublicJobOpening>(`/careers/openings/${encodeURIComponent(identifier)}`);
  },

  async getCategories(signal?: AbortSignal): Promise<JobCategory[]> {
    return extractList<JobCategory>(await apiClient.get('/careers/categories', { signal }));
  },

  async getInstitutions(signal?: AbortSignal): Promise<Institution[]> {
    return extractList<Institution>(await apiClient.get('/careers/institutions', { signal }));
  },

  async getPublicWorkers(search?: string): Promise<PublicDailyWageWorker[]> {
    const json = await apiClient.get<unknown>('/careers/daily-wage-workers', {
      params: { page: 1, limit: 100, isActive: true, status: 'APPROVED', search },
    });
    return extractList<PublicDailyWageWorker>(json);
  },

  async registerWorker(payload: Record<string, unknown>): Promise<void> {
    await apiClient.post('/careers/daily-wage-workers/public', payload, { auth: true });
  },

  async getOpenings(params: { page: number; limit: number; search?: string; jobCategoryId?: string }) {
    const json = await apiClient.get<unknown>('/careers/openings', { params: { ...params, approvalStatus: 'APPROVED', isActive: true } });
    const items = extractList<PublicJobOpening>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit) };
  },

  async getLookups(signal?: AbortSignal): Promise<{
    categories: JobCategory[];
    ministries: Ministry[];
    institutions: Institution[];
  }> {
    const [categories, ministries, institutions] = await Promise.all([
      careerService.getCategories(signal),
      apiClient.get<unknown>('/careers/ministries', { signal }).then(extractList<Ministry>),
      careerService.getInstitutions(signal),
    ]);
    return { categories, ministries, institutions };
  },

  async getSkills(signal?: AbortSignal, activeOnly = false): Promise<DailyWageSkill[]> {
    const json = await apiClient.get<unknown>('/careers/daily-wage-skills', { signal, params: activeOnly ? { isActive: true } : undefined });
    return extractList<DailyWageSkill>(json);
  },

  async saveSkill(payload: Record<string, unknown>, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/careers/daily-wage-skills/${editingId}`, payload, {
        auth: true,
      });
    } else {
      await apiClient.post<unknown>('/careers/daily-wage-skills', payload, { auth: true });
    }
  },

  async deleteSkill(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/careers/daily-wage-skills/${id}`, { auth: true });
  },

  async getWorkers(query: AdminWorkerQuery = {}): Promise<{
    items: DailyWageWorker[];
    pagination: PaginationMeta;
  }> {
    const { signal, ...params } = query;
    const json = await apiClient.get<unknown>('/careers/daily-wage-workers', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 12,
        status: params.status || 'ALL',
        search: params.search?.trim() || undefined,
      },
      signal,
    });
    const items = extractList<DailyWageWorker>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit ?? 12) };
  },

  async saveWorker(payload: Record<string, unknown>, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/careers/daily-wage-workers/${editingId}`, payload, {
        auth: true,
      });
    } else {
      await apiClient.post<unknown>('/careers/daily-wage-workers', payload, { auth: true });
    }
  },

  async toggleWorkerActive(id: string, isActive: boolean): Promise<void> {
    await apiClient.patch<unknown>(
      `/careers/daily-wage-workers/${id}/status`,
      { isActive },
      { auth: true }
    );
  },

  async deleteWorker(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/careers/daily-wage-workers/${id}`, { auth: true });
  },

  async getJobs(query: AdminJobQuery = {}): Promise<{
    items: JobPost[];
    pagination: PaginationMeta;
  }> {
    const { signal, ...params } = query;
    const json = await apiClient.get<unknown>('/careers/jobs', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 12,
        approvalStatus:
          params.approvalStatus && params.approvalStatus !== 'ALL'
            ? params.approvalStatus
            : undefined,
        userId: params.userId,
        jobCategoryId:
          params.jobCategoryId && params.jobCategoryId !== 'ALL'
            ? params.jobCategoryId
            : undefined,
        search: params.search?.trim() || undefined,
      },
      signal,
    });
    const items = extractList<JobPost>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit ?? 12) };
  },

  async saveJob(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/careers/jobs/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/careers/jobs', formData, { auth: true });
    }
  },

  async toggleJobActive(id: string, isActive: boolean): Promise<void> {
    await apiClient.patch<unknown>(`/careers/jobs/${id}/status`, { isActive }, { auth: true });
  },

  async deleteJob(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/careers/jobs/${id}`, { auth: true });
  },

  async saveCategory(
    payload: FormData | Record<string, unknown>,
    editingId?: string | null
  ): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/careers/categories/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/careers/categories', payload, { auth: true });
    }
  },

  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/careers/categories/${id}`, { auth: true });
  },

  async saveMinistry(
    payload: { name: string; nameSi: string | null },
    editingId?: string | null
  ): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/careers/ministries/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/careers/ministries', payload, { auth: true });
    }
  },

  async deleteMinistry(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/careers/ministries/${id}`, { auth: true });
  },

  async saveInstitution(
    payload: { name: string; nameSi: string | null; ministryId: string | null },
    editingId?: string | null
  ): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/careers/institutions/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/careers/institutions', payload, { auth: true });
    }
  },

  async deleteInstitution(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/careers/institutions/${id}`, { auth: true });
  },
};
