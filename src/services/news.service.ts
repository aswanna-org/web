import {
  getEntityWithFallback,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface NewsItem {
  id: string;
  title?: string;
  sinhalaTitle?: string;
  slug?: string;
  content?: string;
  sinhalaContent?: string;
  category?: string;
  image?: string;
  authorName?: string;
  authorEmail?: string;
  authorAvatar?: string;
  youtubeUrl?: string | null;
  createdAt: string;
}

export interface NewsComment {
  id: string;
  content: string;
  createdAt: string;
  user?: {
    name?: string | null;
    email?: string | null;
  } | null;
}

export interface NewsQuery {
  page?: number;
  limit?: number;
  auth?: boolean;
  category?: string;
  search?: string;
  signal?: AbortSignal;
}

export const newsService = {
  async getCategoryCounts(): Promise<{ category: string; count: number }[]> {
    const json = await apiClient.get<{ counts?: { category: string; count: number }[] }>('/news/categories/counts');
    return json.counts ?? extractList(json);
  },

  getBySlugOrId(identifier: string): Promise<NewsItem> {
    const id = encodeURIComponent(identifier);
    return getEntityWithFallback<NewsItem>([`/news/${id}`, `/news/slug/${id}`]);
  },

  async getNews(query: NewsQuery = {}): Promise<{
    items: NewsItem[];
    pagination: PaginationMeta;
  }> {
    const { signal, auth = true, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>('/news', {
      auth,
      params: {
        category: params.category,
        search: params.search,
        page: params.page ?? 1,
        limit,
      },
      signal,
    });
    const items = extractList<NewsItem>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveNews(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/news/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/news', formData, { auth: true });
    }
  },

  async deleteNews(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/news/${id}`, { auth: true });
  },

  async getComments(newsId: string, signal?: AbortSignal): Promise<NewsComment[]> {
    const json = await apiClient.get<unknown>(`/news/${newsId}/comments`, { signal });
    return extractList<NewsComment>(json);
  },

  async deleteComment(commentId: string): Promise<void> {
    await apiClient.delete<unknown>(`/news/comments/${commentId}`, { auth: true });
  },
};
