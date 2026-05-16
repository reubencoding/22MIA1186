import { logRequest, logResponse, logApiError } from '../../../../logging_middleware/index';

export type NotificationSeverity = 'info' | 'warning' | 'error' | 'success';
export type NotificationStatus = 'unread' | 'read' | 'archived';

export interface Notification {
  id: string;
  title: string;
  message: string;
  severity: NotificationSeverity;
  status: NotificationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNotificationPayload {
  title: string;
  message: string;
  severity: NotificationSeverity;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

const BASE_URL =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE_URL) ||
  'http://localhost:3001';

async function apiFetch<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${path}`;
  logRequest(method, url);

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    logResponse(method, url, res.status);

    if (!res.ok) {
      const errorText = await res.text();
      return { data: null, error: errorText || `HTTP ${res.status}` };
    }

    const data: T = await res.json();
    return { data, error: null };
  } catch (err) {
    logApiError(method, url, err);
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return { data: null, error: msg };
  }
}

export async function fetchNotifications(): Promise<ApiResponse<Notification[]>> {
  return apiFetch<Notification[]>('GET', '/api/notifications');
}

export async function fetchNotificationById(id: string): Promise<ApiResponse<Notification>> {
  return apiFetch<Notification>('GET', `/api/notifications/${id}`);
}

export async function createNotification(
  payload: CreateNotificationPayload
): Promise<ApiResponse<Notification>> {
  return apiFetch<Notification>('POST', '/api/notifications', payload);
}

export async function markAsRead(id: string): Promise<ApiResponse<Notification>> {
  return apiFetch<Notification>('PATCH', `/api/notifications/${id}/read`);
}

export async function archiveNotification(id: string): Promise<ApiResponse<Notification>> {
  return apiFetch<Notification>('PATCH', `/api/notifications/${id}/archive`);
}

export async function deleteNotification(id: string): Promise<ApiResponse<void>> {
  return apiFetch<void>('DELETE', `/api/notifications/${id}`);
}

export async function markAllAsRead(): Promise<ApiResponse<{ updated: number }>> {
  return apiFetch<{ updated: number }>('PATCH', '/api/notifications/read-all');
}
