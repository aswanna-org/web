import { Bell, Check, CheckCheck, ExternalLink, RefreshCw, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdminNotifications } from '../../context/useAdminNotifications';
import {
  adminActivityService,
  type AdminNotification,
} from '../../services/adminActivity.service';
import { useConfirm } from './ConfirmDialog';

const PAGE_SIZE = 20;

type NotificationTab = 'all' | 'unread' | 'read';

const TABS: { id: NotificationTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
];

const EMPTY_STATES: Record<NotificationTab, { title: string; description: string }> = {
  all: {
    title: 'No notifications yet',
    description: 'New user updates and guest messages will appear here.',
  },
  unread: {
    title: 'No unread notifications',
    description: 'You are all caught up.',
  },
  read: {
    title: 'No read notifications',
    description: 'Notifications you mark as read will appear here.',
  },
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function formatTimestamp(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function AdminNotificationsPopover({ onClose }: { onClose: () => void }) {
  const { confirm } = useConfirm();
  const { unreadCount, refreshUnreadCount } = useAdminNotifications();
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NotificationTab>('all');

  const unreadNotifications = notifications.filter((item) => item.readAt === null);
  const readNotifications = notifications.filter((item) => item.readAt !== null);
  const notificationsByTab: Record<NotificationTab, AdminNotification[]> = {
    all: notifications,
    unread: unreadNotifications,
    read: readNotifications,
  };
  const visibleNotifications = notificationsByTab[activeTab];

  const fetchNotifications = useCallback(
    (signal?: AbortSignal) =>
      adminActivityService.getNotifications({ page: 1, limit: PAGE_SIZE, signal }),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchNotifications(controller.signal)
      .then((result) => {
        setNotifications(result.items);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error('Failed to fetch admin notifications:', error);
        setErrorMessage(getErrorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [fetchNotifications]);

  const syncUnreadCount = async () => {
    try {
      await refreshUnreadCount();
    } catch (error) {
      console.error('Notification changed, but unread count refresh failed:', error);
      setErrorMessage('Notification updated, but the unread count could not be refreshed.');
    }
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await fetchNotifications();
      setNotifications(result.items);
    } catch (error) {
      console.error('Failed to fetch admin notifications:', error);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
    await syncUnreadCount();
  };

  const handleMarkRead = async (notification: AdminNotification) => {
    setBusyAction(notification.id);
    setErrorMessage(null);
    try {
      const updated = await adminActivityService.markRead(notification.id);
      setNotifications((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      await syncUnreadCount();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusyAction(null);
    }
  };

  const handleMarkAllRead = async () => {
    setBusyAction('all');
    setErrorMessage(null);
    try {
      await adminActivityService.markAllRead();
      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((item) => (item.readAt ? item : { ...item, readAt })),
      );
      await syncUnreadCount();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusyAction(null);
    }
  };

  const handleDelete = async (notification: AdminNotification) => {
    const shouldDelete = await confirm({
      title: 'Delete Notification',
      message: 'Delete this notification? This action cannot be undone.',
      confirmText: 'Delete',
      itemName: notification.message,
    });
    if (!shouldDelete) return;

    setBusyAction(notification.id);
    setErrorMessage(null);
    try {
      await adminActivityService.deleteNotification(notification.id);
      setNotifications((current) => current.filter((item) => item.id !== notification.id));
      await syncUnreadCount();
    } catch (error) {
      console.error('Failed to delete notification:', error);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <section
      id="admin-notifications-popover"
      role="dialog"
      aria-label="Notifications"
      className="fixed right-2 top-[4.5rem] z-[60] flex max-h-[min(70vh,34rem)] w-[min(40rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
    >
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              {unreadCount === null ? '—' : `${unreadCount} unread`}
            </span>
          </div>
          <p className="mt-1 text-[10px] text-slate-500">Latest user updates and contact messages</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isLoading}
            aria-label="Refresh notifications"
            title="Refresh"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={() => void handleMarkAllRead()}
            disabled={unreadCount === null || unreadCount === 0 || busyAction !== null}
            aria-label="Mark all notifications as read"
            title="Mark all read"
            className="rounded-lg p-1.5 text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={15} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={15} />
          </button>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Filter notifications"
        className="flex gap-1 border-b border-slate-100 px-3"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {notificationsByTab[tab.id].length}
              </span>
            </button>
          );
        })}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mx-3 mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700"
        >
          {errorMessage}
        </div>
      )}

      <div key={activeTab} role="tabpanel" className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 px-4 py-10 text-xs text-slate-500">
            <RefreshCw size={14} className="animate-spin" />
            Loading notifications...
          </div>
        ) : visibleNotifications.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <Bell size={20} className="mx-auto text-slate-300" />
            <p className="mt-2 text-xs font-semibold text-slate-700">
              {EMPTY_STATES[activeTab].title}
            </p>
            <p className="mt-1 text-[10px] text-slate-500">
              {EMPTY_STATES[activeTab].description}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibleNotifications.map((notification) => {
              const isBusy = busyAction === notification.id || busyAction === 'all';
              const isUnread = notification.readAt === null;

              return (
                <li
                  key={notification.id}
                  className={`flex items-start gap-2.5 px-3 py-2.5 ${
                    isUnread ? 'bg-emerald-50/50' : 'bg-white'
                  }`}
                >
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                      isUnread ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                    aria-label={isUnread ? 'Unread' : 'Read'}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-xs font-semibold text-slate-900">
                      {notification.message}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {notification.actorName} <span aria-hidden="true">·</span>{' '}
                      {formatTimestamp(notification.createdAt)}
                    </p>
                    {notification.targetPath && (
                      <Link
                        to={notification.targetPath}
                        onClick={onClose}
                        className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:text-emerald-800"
                      >
                        View contact messages
                        <ExternalLink size={11} />
                      </Link>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {isUnread && (
                      <button
                        type="button"
                        onClick={() => void handleMarkRead(notification)}
                        disabled={isBusy || busyAction !== null}
                        aria-label="Mark as read"
                        title="Mark as read"
                        className="rounded p-1 text-slate-500 transition-colors hover:bg-emerald-100 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDelete(notification)}
                      disabled={isBusy || busyAction !== null}
                      aria-label="Delete notification"
                      title="Delete notification"
                      className="rounded p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}