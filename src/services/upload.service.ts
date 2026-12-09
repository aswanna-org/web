import { apiClient } from './apiClient';

export interface UploadImageResponse {
  url?: string;
  data?: { url?: string };
}

export const uploadService = {
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('image', file);

    const data = await apiClient.post<UploadImageResponse>('/upload/image', formData, {
      auth: true,
    });

    return data?.url || data?.data?.url || '';
  },
};
