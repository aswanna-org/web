import {
  getEntityWithFallback,
  API_BASE_URL,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';
import { authStorage } from './authStorage';

export interface AgriPublicationSubject {
  id: string;
  slug: string;
  nameSi: string;
  nameEn: string;
  descriptionSi?: string | null;
  descriptionEn?: string | null;
  activeState: boolean;
  _count?: {
    publications: number;
  };
}

export interface AgriPublicationAndHandbook {
  id: string;
  slug: string;
  activeState: boolean;
  publishedState: boolean;
  typeSi?: string | null;
  typeEn?: string | null;
  titleSi: string;
  titleEn: string;
  publisherSi?: string | null;
  publisherEn?: string | null;
  authorSi?: string | null;
  authorEn?: string | null;
  subjectId?: string | null;
  subject?: AgriPublicationSubject | null;
  subjectSi?: string | null;
  subjectEn?: string | null;
  pdfUrl?: string | null;
  thumbnail?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPublicationQuery {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  subjectId?: string;
  publishedState?: boolean;
  activeState?: boolean;
  signal?: AbortSignal;
}

export interface PublicationSubjectPayload {
  nameEn: string;
  nameSi: string;
  descriptionEn?: string;
  descriptionSi?: string;
  activeState: boolean;
}

export const publicationService = {
  async getPublications(params: {
    page: number;
    limit: number;
    search?: string;
    type?: string;
    subjectId?: string;
  }) {
    const json = await apiClient.get<unknown>('/publications-handbooks', { params });
    const items = extractList<AgriPublicationAndHandbook>(json);
    return { items, pagination: extractPagination(json, items.length, params.limit) };
  },

  getBySlugOrId(identifier: string): Promise<AgriPublicationAndHandbook> {
    const id = encodeURIComponent(identifier);
    return getEntityWithFallback<AgriPublicationAndHandbook>([`/publications-handbooks/slug/${id}`, `/publications-handbooks/${id}`]);
  },

  async getSubjects(signal?: AbortSignal, activeState?: boolean): Promise<AgriPublicationSubject[]> {
    const json = await apiClient.get<unknown>('/publications-handbooks/subjects', { signal, params: { activeState } });
    return extractList<AgriPublicationSubject>(json);
  },

  async getAdminPublications(query: AdminPublicationQuery = {}): Promise<{
    items: AgriPublicationAndHandbook[];
    pagination: PaginationMeta;
  }> {
    const { signal, ...params } = query;
    const json = await apiClient.get<unknown>('/publications-handbooks/admin/all', {
      auth: true,
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        search: params.search?.trim() || undefined,
        type: params.type && params.type !== 'ALL' ? params.type : undefined,
        subjectId: params.subjectId && params.subjectId !== 'ALL' ? params.subjectId : undefined,
        publishedState:
          params.publishedState !== undefined ? String(params.publishedState) : undefined,
        activeState: params.activeState !== undefined ? String(params.activeState) : undefined,
      },
      signal,
    });
    const items = extractList<AgriPublicationAndHandbook>(json);
    const pagination = extractPagination(json, items.length, params.limit ?? 15);
    return { items, pagination };
  },

  async savePublication(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/publications-handbooks/${editingId}`, formData, {
        auth: true,
      });
    } else {
      await apiClient.post<unknown>('/publications-handbooks', formData, { auth: true });
    }
  },

  async toggleStatus(
    id: string,
    payload: { activeState?: boolean; publishedState?: boolean }
  ): Promise<void> {
    await apiClient.patch<unknown>(`/publications-handbooks/${id}/status`, payload, {
      auth: true,
    });
  },

  async deletePublication(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/publications-handbooks/${id}`, { auth: true });
  },

  async saveSubject(
    payload: PublicationSubjectPayload,
    editingId?: string | null
  ): Promise<AgriPublicationSubject> {
    if (editingId) {
      return apiClient.put<AgriPublicationSubject>(
        `/publications-handbooks/subjects/${editingId}`,
        payload,
        { auth: true }
      );
    }
    return apiClient.post<AgriPublicationSubject>('/publications-handbooks/subjects', payload, {
      auth: true,
    });
  },

  async deleteSubject(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/publications-handbooks/subjects/${id}`, { auth: true });
  },

  uploadPdf(file: File, onProgress?: (percent: number) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('pdf', file);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE_URL}/publications-handbooks/upload-pdf`, true);
      const token = authStorage.getToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          const percent = Math.round((e.loaded / e.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const res = JSON.parse(xhr.responseText) as { pdfUrl?: string };
            if (res.pdfUrl) {
              resolve(res.pdfUrl);
            } else {
              reject(new Error('Server did not return a valid file URL.'));
            }
          } catch {
            reject(new Error('Failed to parse server upload response.'));
          }
        } else {
          try {
            const errRes = JSON.parse(xhr.responseText) as { error?: string };
            reject(new Error(errRes.error || `Upload failed (Status ${xhr.status})`));
          } catch {
            reject(new Error(`Upload failed (Status ${xhr.status})`));
          }
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network error occurred during PDF upload.'));
      };

      xhr.send(formData);
    });
  },

  uploadThumbnail(file: File, onProgress?: (percent: number) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('thumbnail', file);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE_URL}/publications-handbooks/upload-thumbnail`, true);
      const token = authStorage.getToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          const percent = Math.round((e.loaded / e.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const res = JSON.parse(xhr.responseText) as {
              thumbnailUrl?: string;
              thumbnail?: string;
            };
            const url = res.thumbnailUrl || res.thumbnail;
            if (url) {
              resolve(url);
            } else {
              reject(new Error('Server did not return a valid image URL.'));
            }
          } catch {
            reject(new Error('Failed to parse upload response.'));
          }
        } else {
          reject(new Error(`Upload failed (Status ${xhr.status})`));
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network error occurred during image upload.'));
      };

      xhr.send(formData);
    });
  },
};
