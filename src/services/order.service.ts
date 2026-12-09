import {
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';

export interface OrderItem {
  id: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  name: string;
  email?: string;
  address: string;
  mobile: string;
  secondaryMobile?: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderListQuery {
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

export const orderService = {
  async getOrders(query: OrderListQuery = {}): Promise<{
    items: Order[];
    pagination: PaginationMeta;
  }> {
    const { signal, page = 1, limit = 15 } = query;
    const json = await apiClient.get<unknown>('/orders', {
      auth: true,
      params: { page, limit },
      signal,
    });
    const items = extractList<Order>(json);
    const pagination = extractPagination(json, items.length, limit);
    return { items, pagination };
  },

  async updateStatus(id: string, status: string): Promise<void> {
    await apiClient.put<unknown>(
      `/orders/${id}/status`,
      { status },
      { auth: true }
    );
  },

  async deleteOrder(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/orders/${id}`, { auth: true });
  },
};
