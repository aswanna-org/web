import {
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export type AdminActivityAction = 'CREATE' | 'UPDATE' | 'DELETE';

export interface AdminNotification {
  id: string;
  actorId: string | null;
  actorName: string;
  action: AdminActivityAction;
  resource: string;
  message: string;
  targetPath: string | null;
  createdAt: string;
  readAt: string | null;
}

export interface AdminNotificationQuery {
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getUnreadCount(response: unknown): number {
  const root = isRecord(response) ? response : {};
  const data = isRecord(root.data) ? root.data : root;
  const count = data.count;
  if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) {
    throw new Error('The server returned an invalid unread notification count.');
  }
  return count;
}

function getFeedUnreadCount(response: unknown): number {
  const root = isRecord(response) ? response : {};
  const data = isRecord(root.data) ? root.data : root;
  const count = data.unreadCount;
  if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) {
    throw new Error('The server returned an invalid unread notification count.');
  }
  return count;
}

export const adminActivityService = {
  async getNotifications(query: AdminNotificationQuery = {}): Promise<{
    items: AdminNotification[];
    pagination: PaginationMeta;
    unreadCount: number;
  }> {
    const { page = 1, limit = 20, signal } = query;
    const response = await apiClient.get<unknown>('/admin-notifications', {
      auth: true,
      params: { page, limit },
      signal,
    });
    const items = extractList<AdminNotification>(response);

    return {
      items,
      pagination: extractPagination(response, items.length, limit),
      unreadCount: getFeedUnreadCount(response),
    };
  },

  async getUnreadCount(signal?: AbortSignal): Promise<{ count: number }> {
    const response = await apiClient.get<unknown>('/admin-notifications/unread-count', {
      auth: true,
      signal,
    });
    return { count: getUnreadCount(response) };
  },

  async markRead(id: string): Promise<AdminNotification> {
    return apiClient.patch<AdminNotification>(
      `/admin-notifications/${encodeURIComponent(id)}/read`,
      {},
      { auth: true },
    );
  },

  async markAllRead(): Promise<void> {
    await apiClient.patch('/admin-notifications/read-all', {}, { auth: true });
  },

  async deleteNotification(id: string): Promise<void> {
    await apiClient.delete(`/admin-notifications/${encodeURIComponent(id)}`, { auth: true });
  },
};
