import { ApiError, getEntity, apiClient, extractList } from './apiClient';

export interface PlatformSubType {
  id: string;
  name: string;
  slug: string;
  platformId: string;
  platform?: {
    id: string;
    name: string;
    slug: string;
    icon?: string | null;
    imageUrl?: string | null;
  };
  _count?: { socialLinks: number };
  createdAt: string;
  updatedAt: string;
}

export interface Platform {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  imageUrl?: string | null;
  subTypes?: PlatformSubType[];
  _count?: { subTypes: number; socialLinks: number };
  createdAt: string;
  updatedAt: string;
}

export interface SocialLink {
  id: string;
  title: string;
  slug: string;
  hyperlink: string;
  imageUrl?: string | null;
  icon?: string | null;
  description?: string | null;
  activeState: boolean;
  order: number;
  platformId: string;
  platform?: {
    id: string;
    name: string;
    slug: string;
    icon?: string | null;
    imageUrl?: string | null;
  };
  subTypeId?: string | null;
  subType?: { id: string; name: string; slug: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubTypePayload {
  name: string;
  platformId: string;
  slug?: string;
}

export const socialLinkService = {
  async getPlatformBySlug(slug: string): Promise<(Platform & { socialLinks?: SocialLink[] }) | null> {
    try {
      return await getEntity<Platform & { socialLinks?: SocialLink[] }>(`/platforms/${encodeURIComponent(slug)}`);
    } catch (error) {
      if (error instanceof ApiError) return null;
      throw error;
    }
  },

  async getAll(signal?: AbortSignal): Promise<{
    links: SocialLink[];
    platforms: Platform[];
    subTypes: PlatformSubType[];
  }> {
    const [linksRes, platformsRes, subTypesRes] = await Promise.all([
      apiClient.get<unknown>('/social-links', { auth: true, signal }),
      apiClient.get<unknown>('/platforms', {
        auth: true,
        params: { includeSubTypes: true },
        signal,
      }),
      apiClient.get<unknown>('/platform-sub-types', { auth: true, signal }),
    ]);

    return {
      links: extractList<SocialLink>(linksRes),
      platforms: extractList<Platform>(platformsRes),
      subTypes: extractList<PlatformSubType>(subTypesRes),
    };
  },

  async saveLink(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/social-links/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/social-links', formData, { auth: true });
    }
  },

  async toggleLinkStatus(id: string): Promise<void> {
    await apiClient.patch<unknown>(`/social-links/${id}/status`, undefined, { auth: true });
  },

  async deleteLink(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/social-links/${id}`, { auth: true });
  },

  async savePlatform(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/platforms/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/platforms', formData, { auth: true });
    }
  },

  async deletePlatform(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/platforms/${id}`, { auth: true });
  },

  async saveSubType(payload: SubTypePayload, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/platform-sub-types/${editingId}`, payload, { auth: true });
    } else {
      await apiClient.post<unknown>('/platform-sub-types', payload, { auth: true });
    }
  },

  async deleteSubType(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/platform-sub-types/${id}`, { auth: true });
  },
};
