import {
  getEntity,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface CourseModule {
  id?: string;
  moduleOrder: number;
  moduleTitle: string;
  moduleDescription?: string;
}

export interface CourseCategory {
  id: string;
  categoryNameSi: string;
  categoryNameEn: string;
  slug: string;
  iconClass?: string;
}

export interface EducationType {
  id: string;
  nameSi: string;
  nameEn: string;
  nameTa?: string | null;
  slug: string;
  description?: string | null;
  image?: string | null;
  iconClass?: string | null;
  order: number;
  isActive: boolean;
  coursesCount?: number;
  _count?: { courses: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface Instructor {
  id: string;
  fullName: string;
  designation?: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
  bio?: string;
  profileImageUrl?: string;
}

export interface RelatedJob {
  id: string;
  name: string;
  _count?: {
    courses: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CourseLevel {
  slug?: string;
  id: string;
  name: string;
  nameSi?: string;
}

export interface CourseApplication {
  id: string;
  courseId: string;
  applicantName: string;
  applicantPhone: string;
  applicantEmail?: string | null;
  applicantNic?: string | null;
  applicantDistrict?: string | null;
  remarks?: string | null;
  status: string;
  appliedAt: string;
  course?: {
    id: string;
    courseCode: string;
    title: string;
    courseLevel: string;
    courseFee: number;
    category?: {
      categoryNameSi: string;
      categoryNameEn: string;
    };
  };
}

export interface Course {
  id: string;
  courseCode: string;
  title: string;
  titleEn?: string | null;
  titleSi?: string | null;
  slug: string;
  categoryId: string;
  educationTypeId?: string | null;
  instructorId?: string | null;
  courseLevel: string;
  deliveryMode: string;
  mediums: string[];
  description?: string | null;
  descriptionEn?: string | null;
  descriptionSi?: string | null;
  durationValue: number;
  durationUnit: string;
  startDate?: string | null;
  deadlineDate?: string | null;
  applicationCallingMonth?: string | null;
  enrollmentMonth?: string | null;
  startMonth?: string | null;
  classSchedule?: string | null;
  venueLocation?: string | null;
  venueLocations?: string[];
  entryRequirements?: string | null;
  certificateType?: string | null;
  accreditedBy?: string | null;
  courseFee: number;
  applyUrl?: string | null;
  applicationFileUrl?: string | null;
  bannerImageUrl?: string | null;
  status: string;
  institutionType?: string;
  institutionTypeSi?: string;
  institutionTypeEn?: string;
  applicationCalled?: boolean;
  internalNotes?: string | null;
  createdAt: string;
  category?: CourseCategory;
  educationType?: EducationType;
  instructor?: Instructor;
  relatedJobs?: RelatedJob[];
  modules?: CourseModule[];
  _count?: { modules: number; applications: number };
}

export interface CourseKpis {
  total: number;
  published: number;
  draft: number;
  archived: number;
  free: number;
}

export interface CourseApplicationKpis {
  total: number;
  pending: number;
  approved: number;
  contacted: number;
  rejected: number;
}

export interface AdminCourseQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  educationTypeId?: string;
  status?: string;
  courseLevel?: string;
  institutionType?: string;
  signal?: AbortSignal;
}

export interface AdminCourseApplicationQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  courseId?: string;
  signal?: AbortSignal;
}

export const courseService = {
  async getLevels(): Promise<CourseLevel[]> {
    const json = await apiClient.get<unknown>('/courses/levels');
    return extractList<CourseLevel>(json);
  },

  async apply(payload: {
    courseId: string;
    applicantName: string;
    applicantPhone: string;
    applicantEmail: string;
    applicantNic: string;
    applicantDistrict: string;
    remarks: string;
  }): Promise<void> {
    await apiClient.post('/courses/apply', payload);
  },

  async getPublicCourses(params: {
    page: number;
    limit: number;
    educationTypeId?: string;
    courseLevel?: string;
    search?: string;
  }) {
    const json = await apiClient.get<unknown>('/courses', { params });
    const items = extractList<Course>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit) };
  },

  getBySlug(slug: string): Promise<Course> {
    return getEntity<Course>(`/courses/${encodeURIComponent(slug)}`);
  },

  async getAdminCourses(query: AdminCourseQuery = {}): Promise<{
    items: Course[];
    pagination: PaginationMeta;
    kpis?: CourseKpis;
  }> {
    const { signal, ...params } = query;
    const json = await apiClient.get<{ kpis?: CourseKpis }>('/courses/admin/all', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 12,
        search: params.search || undefined,
        categoryId: params.categoryId && params.categoryId !== 'all' ? params.categoryId : undefined,
        educationTypeId:
          params.educationTypeId && params.educationTypeId !== 'all'
            ? params.educationTypeId
            : undefined,
        status: params.status && params.status !== 'all' ? params.status : undefined,
        courseLevel:
          params.courseLevel && params.courseLevel !== 'all' ? params.courseLevel : undefined,
        institutionType:
          params.institutionType && params.institutionType !== 'all'
            ? params.institutionType
            : undefined,
      },
      signal,
    });
    const items = extractList<Course>(json);
    const pagination = extractPagination(json, items.length, params.limit ?? 12);
    return { items, pagination, kpis: json.kpis };
  },

  async saveCourse(formData: FormData, editingId?: string | null): Promise<Course> {
    if (editingId) {
      return apiClient.put<Course>(`/courses/${editingId}`, formData, { auth: true });
    }
    return apiClient.post<Course>('/courses', formData, { auth: true });
  },

  async updateCourseFields(
    courseId: string,
    payload: { status?: string; applicationCalled?: boolean }
  ): Promise<Course> {
    return apiClient.put<Course>(`/courses/${courseId}`, payload, { auth: true });
  },

  async deleteCourse(courseId: string): Promise<void> {
    await apiClient.delete<unknown>(`/courses/${courseId}`, { auth: true });
  },

  async getAdminApplications(query: AdminCourseApplicationQuery = {}): Promise<{
    items: CourseApplication[];
    pagination: PaginationMeta;
    kpis?: CourseApplicationKpis;
  }> {
    const { signal, ...params } = query;
    const json = await apiClient.get<{ kpis?: CourseApplicationKpis }>(
      '/courses/admin/applications',
      {
        auth: true,
        params: {
          page: params.page ?? 1,
          limit: params.limit ?? 12,
          search: params.search || undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
          courseId: params.courseId && params.courseId !== 'all' ? params.courseId : undefined,
        },
        signal,
      }
    );
    const items = extractList<CourseApplication>(json);
    const pagination = extractPagination(json, items.length, params.limit ?? 12);
    return { items, pagination, kpis: json.kpis };
  },

  async updateApplication(
    appId: string,
    payload: { status: string; remarks?: string }
  ): Promise<CourseApplication> {
    return apiClient.put<CourseApplication>(`/courses/admin/applications/${appId}`, payload, {
      auth: true,
    });
  },

  async deleteApplication(appId: string): Promise<void> {
    await apiClient.delete<unknown>(`/courses/admin/applications/${appId}`, { auth: true });
  },

  async getEducationTypes(signal?: AbortSignal, all = true): Promise<EducationType[]> {
    const json = await apiClient.get<unknown>('/courses/types', {
      params: all ? { all: true } : undefined,
      signal,
    });
    return extractList<EducationType>(json);
  },

  async getLookups(signal?: AbortSignal): Promise<{
    categories: CourseCategory[];
    instructors: Instructor[];
    relatedJobs: RelatedJob[];
    levels: CourseLevel[];
    educationTypes: EducationType[];
  }> {
    const [catRes, insRes, jobsRes, levelsRes, typesRes] = await Promise.all([
      apiClient.get<unknown>('/courses/categories', { params: { all: true }, signal }),
      apiClient.get<unknown>('/courses/instructors', { signal }),
      apiClient.get<unknown>('/courses/related-jobs', { signal }),
      apiClient.get<unknown>('/courses/levels', { signal }),
      apiClient.get<unknown>('/courses/types', { params: { all: true }, signal }),
    ]);

    return {
      categories: extractList<CourseCategory>(catRes),
      instructors: extractList<Instructor>(insRes),
      relatedJobs: extractList<RelatedJob>(jobsRes),
      levels: extractList<CourseLevel>(levelsRes),
      educationTypes: extractList<EducationType>(typesRes),
    };
  },

  async createCategory(payload: {
    categoryNameSi: string;
    categoryNameEn: string;
    slug: string;
    iconClass?: string;
  }): Promise<CourseCategory> {
    return apiClient.post<CourseCategory>('/courses/categories', payload, { auth: true });
  },

  async createInstructor(payload: {
    fullName: string;
    designation?: string;
    phone: string;
    whatsappNumber?: string;
    email?: string;
    bio?: string;
  }): Promise<Instructor> {
    return apiClient.post<Instructor>('/courses/instructors', payload, { auth: true });
  },

  async createRelatedJob(name: string): Promise<RelatedJob> {
    return apiClient.post<RelatedJob>('/courses/related-jobs', { name }, { auth: true });
  },

  async updateRelatedJob(id: string, name: string): Promise<RelatedJob> {
    return apiClient.put<RelatedJob>(`/courses/related-jobs/${id}`, { name }, { auth: true });
  },

  async deleteRelatedJob(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/courses/related-jobs/${id}`, { auth: true });
  },

  async saveEducationType(formData: FormData, editingId?: string | null): Promise<EducationType> {
    if (editingId) {
      return apiClient.put<EducationType>(`/courses/types/${editingId}`, formData, { auth: true });
    }
    return apiClient.post<EducationType>('/courses/types', formData, { auth: true });
  },

  async toggleEducationTypeActive(id: string, isActive: boolean): Promise<EducationType> {
    return apiClient.put<EducationType>(`/courses/types/${id}`, { isActive }, { auth: true });
  },

  async deleteEducationType(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/courses/types/${id}`, { auth: true });
  },
};
