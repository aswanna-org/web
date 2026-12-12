import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { adminActivityService } from '../services/adminActivity.service';
import { AdminNotificationsContext } from './adminNotificationsState';

export function AdminNotificationsProvider({ children }: { children: ReactNode }) {
  const [unreadCount, setUnreadCount] = useState<number | null>(null);

  const refreshUnreadCount = useCallback(async () => {
    const result = await adminActivityService.getUnreadCount();
    setUnreadCount(result.count);
  }, []);

  useEffect(() => {
    const refresh = () => {
      void refreshUnreadCount().catch((error: unknown) => {
        console.error('Failed to refresh admin notification count:', error);
      });
    };

    refresh();
    const intervalId = window.setInterval(refresh, 30_000);
    return () => window.clearInterval(intervalId);
  }, [refreshUnreadCount]);

  const value = useMemo(
    () => ({ unreadCount, refreshUnreadCount }),
    [unreadCount, refreshUnreadCount],
  );

  return (
    <AdminNotificationsContext.Provider value={value}>
      {children}
    </AdminNotificationsContext.Provider>
  );
}
