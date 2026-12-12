import { createContext } from 'react';

export interface AdminNotificationsContextValue {
  unreadCount: number | null;
  refreshUnreadCount: () => Promise<void>;
}

export const AdminNotificationsContext = createContext<
  AdminNotificationsContextValue | undefined
>(undefined);
