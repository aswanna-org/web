import {
  getEntityWithFallback,
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface BlogItem {
  id: string;
  title?: string;
  sinhalaTitle?: string;
  slug?: string;
  content?: string;
  sinhalaContent?: string;
  image?: string;
  authorName?: string;
  authorEmail?: string;
  authorAvatar?: string;
  createdAt: string;
}

export interface BlogComment {
  id: string;
  content: string;
  createdAt: string;
  user?: {
    name?: string | null;
    email?: string | null;
  } | null;
}

export interface BlogQuery {
  page?: number;
  limit?: number;
  auth?: boolean;
  signal?: AbortSignal;
}

export const blogService = {
  getBySlugOrId(identifier: string): Promise<BlogItem> {
    const id = encodeURIComponent(identifier);
    return getEntityWithFallback<BlogItem>([`/blogs/${id}`, `/blogs/slug/${id}`]);
  },

  async getBlogs(query: BlogQuery = {}): Promise<{
    items: BlogItem[];
    pagination: PaginationMeta;
  }> {
    const { signal, auth = true, ...params } = query;
    const limit = params.limit ?? 15;
    const json = await apiClient.get<unknown>('/blogs', {
      auth,
      params: {
        page: params.page ?? 1,
        limit,
      },
      signal,
    });
    const items = extractList<BlogItem>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async saveBlog(formData: FormData, editingId?: string | null): Promise<void> {
    if (editingId) {
      await apiClient.put<unknown>(`/blogs/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>('/blogs', formData, { auth: true });
    }
  },

  async deleteBlog(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/blogs/${id}`, { auth: true });
  },

  async getComments(blogId: string, signal?: AbortSignal): Promise<BlogComment[]> {
    const json = await apiClient.get<unknown>(`/blogs/${blogId}/comments`, { signal });
    return extractList<BlogComment>(json);
  },

  async deleteComment(commentId: string): Promise<void> {
    await apiClient.delete<unknown>(`/blogs/comments/${commentId}`, { auth: true });
  },
};
