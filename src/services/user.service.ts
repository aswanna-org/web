import {
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface ManagedUser {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  role: 'ADMIN' | 'MODERATOR' | 'USER' | string;
  avatar?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  totalUsers: number;
  adminCount: number;
  moderatorCount: number;
  userCount: number;
}

export interface AdminUserQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  signal?: AbortSignal;
}

export interface CreateUserPayload {
  name: string;
  email?: string;
  phone?: string;
  password: string;
  role: string;
}

export interface UpdateUserPayload {
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  password?: string;
}

export const userService = {
  async getAdminUsers(query: AdminUserQuery = {}): Promise<{
    items: ManagedUser[];
    pagination: PaginationMeta;
    stats?: UserStats;
  }> {
    const { signal, page = 1, limit = 12, search, role = 'ALL' } = query;
    const json = await apiClient.get<{ stats?: UserStats }>('/users/admin/all', {
      auth: true,
      params: {
        page,
        limit,
        search: search?.trim() || undefined,
        role,
      },
      signal,
    });
    const items = extractList<ManagedUser>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination, stats: json?.stats };
  },

  async createUser(payload: CreateUserPayload): Promise<unknown> {
    return apiClient.post<unknown>('/users/admin/create', payload, { auth: true });
  },

  async updateUser(id: string, payload: UpdateUserPayload): Promise<unknown> {
    return apiClient.put<unknown>(`/users/admin/${id}`, payload, { auth: true });
  },

  async deleteUser(id: string): Promise<unknown> {
    return apiClient.delete<unknown>(`/users/admin/${id}`, { auth: true });
  },
};
