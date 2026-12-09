import { apiClient } from './apiClient';

export interface UploadImageResponse {
  url?: string;
  data?: { url?: string };
}

export const uploadService = {
  async uploadDocument(file: File): Promise<{ url: string; originalName: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const json = await apiClient.post<{ url?: string; originalName?: string; data?: { url?: string; originalName?: string } }>(
      '/upload/document', formData, { auth: true }
    );
    const data = json?.data ?? json;
    return { url: data?.url ?? '', originalName: data?.originalName ?? file.name };
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('image', file);

    const data = await apiClient.post<UploadImageResponse>('/upload/image', formData, {
      auth: true,
    });

    return data?.url || data?.data?.url || '';
  },
};
