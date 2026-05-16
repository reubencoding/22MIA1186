/**
 * useNotifications Hook
 * ----------------------
 * Custom React hook that manages notification state and provides
 * CRUD operations backed by the notification API layer.
 */

import { useState, useEffect, useCallback } from 'react';
import { Log } from '../../../../logging_middleware/index';
import {
  fetchNotifications,
  createNotification,
  markAsRead,
  archiveNotification,
  deleteNotification,
  markAllAsRead,
  type Notification,
  type CreateNotificationPayload,
  type NotificationSeverity,
  type NotificationStatus,
} from '../api/notificationApi';

// Re-export types for convenience
export type { Notification, NotificationSeverity, NotificationStatus };

// ──────────────────────────────────────────────
// Mock data — used as local state when backend is unavailable
// ──────────────────────────────────────────────

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'System Update Available',
    message: 'A new system update (v2.4.1) is ready to install. Restart required after installation.',
    severity: 'info',
    status: 'unread',
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: '2',
    title: 'High CPU Usage Detected',
    message: 'Server CPU usage exceeded 90% for the past 5 minutes. Investigate running processes.',
    severity: 'warning',
    status: 'unread',
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
  },
  {
    id: '3',
    title: 'Deployment Successful',
    message: 'Production deployment of release v3.0.0 completed without errors.',
    severity: 'success',
    status: 'read',
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: '4',
    title: 'Database Connection Error',
    message: 'Primary database replica failed to respond. Failover to secondary initiated.',
    severity: 'error',
    status: 'unread',
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: '5',
    title: 'Scheduled Maintenance',
    message: 'Planned maintenance window is scheduled for Sunday 02:00–04:00 UTC.',
    severity: 'info',
    status: 'archived',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

// ──────────────────────────────────────────────
// Hook
// ──────────────────────────────────────────────

export interface UseNotificationsReturn {
  notifications: Notification[];
  loading: boolean;
  error: string | null;
  unreadCount: number;
  addNotification: (payload: CreateNotificationPayload) => Promise<void>;
  readNotification: (id: string) => Promise<void>;
  removeNotification: (id: string) => Promise<void>;
  archiveOne: (id: string) => Promise<void>;
  readAll: () => Promise<void>;
  refresh: () => void;
}

export function useNotifications(): UseNotificationsReturn {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // ──── Load notifications ───────────────────
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      Log('frontend', 'info', 'hook', 'useNotifications: fetching notifications');

      const { data, error: apiError } = await fetchNotifications();

      if (cancelled) return;

      if (apiError || !data) {
        // Fall back to mock data so the UI is always functional
        Log('frontend', 'warn', 'hook', `useNotifications: API unavailable, using mock data — ${apiError}`);
        setNotifications(MOCK_NOTIFICATIONS);
      } else {
        Log('frontend', 'info', 'hook', `useNotifications: loaded ${data.length} notifications`);
        setNotifications(data);
      }
      setLoading(false);
    }

    load();
    return () => { cancelled = true; };
  }, [tick]);

  const refresh = useCallback(() => setTick(t => t + 1), []);

  // ──── Unread count ─────────────────────────
  const unreadCount = notifications.filter(n => n.status === 'unread').length;

  // ──── Add ──────────────────────────────────
  const addNotification = useCallback(async (payload: CreateNotificationPayload) => {
    Log('frontend', 'info', 'hook', `useNotifications: creating notification "${payload.title}"`);
    const { data, error: apiError } = await createNotification(payload);

    if (apiError || !data) {
      // Optimistic local insert with a temporary id
      const temp: Notification = {
        id: Date.now().toString(),
        ...payload,
        status: 'unread',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setNotifications(prev => [temp, ...prev]);
      Log('frontend', 'warn', 'hook', 'useNotifications: backend unavailable, notification added locally');
    } else {
      setNotifications(prev => [data, ...prev]);
      Log('frontend', 'info', 'hook', `useNotifications: notification created with id ${data.id}`);
    }
  }, []);

  // ──── Mark as read ─────────────────────────
  const readNotification = useCallback(async (id: string) => {
    Log('frontend', 'info', 'hook', `useNotifications: marking notification ${id} as read`);
    const { error: apiError } = await markAsRead(id);

    if (apiError) {
      Log('frontend', 'warn', 'hook', `useNotifications: markAsRead API failed, updating locally — ${apiError}`);
    }
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, status: 'read', updatedAt: new Date().toISOString() } : n)
    );
  }, []);

  // ──── Archive ──────────────────────────────
  const archiveOne = useCallback(async (id: string) => {
    Log('frontend', 'info', 'hook', `useNotifications: archiving notification ${id}`);
    const { error: apiError } = await archiveNotification(id);

    if (apiError) {
      Log('frontend', 'warn', 'hook', `useNotifications: archive API failed, updating locally — ${apiError}`);
    }
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, status: 'archived', updatedAt: new Date().toISOString() } : n)
    );
  }, []);

  // ──── Delete ───────────────────────────────
  const removeNotification = useCallback(async (id: string) => {
    Log('frontend', 'info', 'hook', `useNotifications: deleting notification ${id}`);
    const { error: apiError } = await deleteNotification(id);

    if (apiError) {
      Log('frontend', 'warn', 'hook', `useNotifications: delete API failed, removing locally — ${apiError}`);
    }
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // ──── Read all ─────────────────────────────
  const readAll = useCallback(async () => {
    Log('frontend', 'info', 'hook', 'useNotifications: marking all notifications as read');
    const { error: apiError } = await markAllAsRead();

    if (apiError) {
      Log('frontend', 'warn', 'hook', `useNotifications: markAllAsRead API failed, updating locally — ${apiError}`);
    }
    setNotifications(prev =>
      prev.map(n => n.status === 'unread' ? { ...n, status: 'read', updatedAt: new Date().toISOString() } : n)
    );
  }, []);

  return {
    notifications,
    loading,
    error,
    unreadCount,
    addNotification,
    readNotification,
    removeNotification,
    archiveOne,
    readAll,
    refresh,
  };
}
