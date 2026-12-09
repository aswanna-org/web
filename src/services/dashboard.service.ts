import { API_BASE_URL, ApiError, apiClient } from './apiClient';
import { authStorage } from './authStorage';

export interface DashboardData {
  counts: {
    news: number;
    blogs: number;
    items: number;
    products: number;
    agroLands: number;
    ascCenters: number;
    orders: number;
    plants: number;
    courses: number;
    shortCourses: number;
    nurseries: number;
    marketplace: number;
    users: number;
    contacts: number;
    institutions: number;
    jobOpenings: number;
  };
  orders: {
    total: number;
    totalRevenue: number;
    pending: number;
    completed: number;
    cancelled: number;
    recent: Array<{
      id: string;
      name: string;
      email?: string;
      mobile?: string;
      totalAmount: number;
      status: string;
      createdAt: string;
      items?: Array<{ id: string; productName: string; quantity: number; price: number }>;
    }>;
  };
  recentInquiries: Array<{
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    service?: string | null;
    message: string;
    status: string;
    createdAt: string;
  }>;
  recentNews: Array<{
    id: string;
    title: string;
    sinhalaTitle?: string | null;
    category?: string | null;
    createdAt: string;
  }>;
}

export interface S3BackupResponse {
  success?: boolean;
  message?: string;
  error?: string;
  data?: {
    copiedFiles?: number;
  };
}

export interface PageTrafficItem {
  path: string;
  title: string;
  views: number;
  users: number;
  viewsPerUser: number;
  percentage: number;
}

export interface CountryTrafficItem {
  country: string;
  countryCode: string;
  activeUsers: number;
  screenPageViews: number;
  percentage: number;
}

export interface ChannelItem {
  channel: string;
  sessions: number;
  users: number;
  percentage: number;
}

export interface DeviceItem {
  device: string;
  users: number;
  percentage: number;
}

export interface CityItem {
  city: string;
  country: string;
  users: number;
  percentage: number;
}

export interface DailyTrendItem {
  date: string;
  rawDate: string;
  users: number;
  views: number;
}

export interface GA4DashboardData {
  success: boolean;
  configured: boolean;
  message?: string;
  error?: string;
  dateRange: {
    startDate: string;
    endDate: string;
    days: number;
  };
  summary: {
    realtimeActiveUsers: number;
    totalActiveUsers: number;
    totalScreenViews: number;
    totalSessions: number;
    totalCountries: number;
    totalRoutes: number;
  };
  pages: PageTrafficItem[];
  countries: CountryTrafficItem[];
  channels: ChannelItem[];
  devices: DeviceItem[];
  cities: CityItem[];
  dailyTrend?: DailyTrendItem[];
}

export const dashboardService = {
  async getCounts(signal?: AbortSignal): Promise<DashboardData> {
    const json = await apiClient.get<{
      success?: boolean;
      data?: DashboardData;
      error?: string;
    }>('/dashboard/counts', {
      auth: true,
      signal,
    });

    if (json?.success && json.data) {
      return json.data;
    }

    throw new Error(json?.error || 'Invalid response from server');
  },

  async downloadBackup(): Promise<{ blob: Blob; filename: string }> {
    const res = await fetch(`${API_BASE_URL}/dashboard/backup`, {
      headers: {
        'Content-Type': 'application/json',
        ...authStorage.getAuthHeaders(),
      },
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new ApiError(
        res.status,
        err.error || `Backup failed with status ${res.status}`,
        err
      );
    }

    const disposition = res.headers.get('content-disposition');
    let filename = `aswanna-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    if (disposition && disposition.includes('filename=')) {
      const matches = /filename="?([^";]+)"?/i.exec(disposition);
      if (matches && matches[1]) {
        filename = matches[1];
      }
    }

    const blob = await res.blob();
    return { blob, filename };
  },

  async syncS3Backup(): Promise<S3BackupResponse> {
    return apiClient.post<S3BackupResponse>('/dashboard/s3-backup', undefined, {
      auth: true,
    });
  },

  async getGA4Dashboard(
    days: number,
    forceRefresh = false,
    signal?: AbortSignal
  ): Promise<GA4DashboardData> {
    try {
      return await apiClient.get<GA4DashboardData>('/analytics/ga4-dashboard', {
        auth: true,
        params: {
          days,
          refresh: forceRefresh ? 'true' : undefined,
        },
        signal,
      });
    } catch (err) {
      if (
        err instanceof ApiError &&
        err.payload &&
        typeof err.payload === 'object' &&
        (err.payload as Partial<GA4DashboardData>).configured
      ) {
        return err.payload as GA4DashboardData;
      }
      throw err;
    }
  },
};
