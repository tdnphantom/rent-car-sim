import type { PushedEvent, PushedEventKind } from '../types/game';

/** Thin client for the game server (server/index.mjs). Everything is under /api. */

export type UserRole = 'player' | 'superuser';

export interface Session {
  token: string;
  username: string;
  role: UserRole;
  /** Server time the session was created; missing on sessions stored by older versions */
  startedAt?: number;
}

export type AnnouncementSeverity = 'info' | 'warning' | 'critical';
export type AnnouncementStyle = 'static' | 'ticker' | 'rotate';

export interface PushBatch {
  batchId: string;
  kind: PushedEventKind;
  amount: number | null;
  note: string;
  createdAt: number;
  expiresAt: number;
  targetAll: boolean;
  username: string | null;
  total: number;
  delivered: number;
  waiting: number;
}

export interface SystemStatus {
  announcement: { id: string; message: string; severity: AnnouncementSeverity; style?: AnnouncementStyle; createdAt: number } | null;
  /** Superuser events waiting for the signed-in player */
  events?: PushedEvent[];
  maintenanceMode: boolean;
  maintenanceMessage: string;
  forceLogoutAfter: number;
  activePlayerCount?: number;
  finalSaveWindowMs?: number;
}

export interface AdminUser {
  id: number;
  username: string;
  role: UserRole;
  updatedAt: number | null;
  saveBytes: number;
}

export type FeedbackCategory = 'suggestion' | 'bug' | 'balance' | 'other';
export type FeedbackStatus = 'unread' | 'read' | 'resolved';

export interface FeedbackContext {
  legalEntity: string | null;
  hqCity: string | null;
  currentDay: number | null;
  fleetCount: number | null;
  cash: number | null;
}

export interface FeedbackMessage {
  id: string;
  username: string;
  companyName: string | null;
  category: FeedbackCategory;
  message: string;
  gameContext: FeedbackContext | null;
  status: FeedbackStatus;
  createdAt: number;
}

export class ApiError extends Error {
  status: number;
  /** Machine-readable reason, e.g. FORCED_LOGOUT */
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(method: string, path: string, token?: string | null, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection.');
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Server error (${res.status})`;
    const code = data && typeof data === 'object' && 'code' in data && typeof data.code === 'string' ? data.code : undefined;
    throw new ApiError(res.status, message, code);
  }
  return data as T;
}

export const api = {
  register: (username: string, password: string) =>
    request<Session>('POST', '/register', null, { username, password }),
  login: (username: string, password: string) =>
    request<Session>('POST', '/login', null, { username, password }),
  logout: (token: string) => request<{ ok: true }>('POST', '/logout', token, {}),
  me: (token: string) => request<{ username: string; role: UserRole; startedAt?: number }>('GET', '/me', token),
  systemStatus: (token?: string | null) => request<SystemStatus>('GET', '/system/status', token),
  adminAnnouncement: (token: string, message: string, severity: AnnouncementSeverity, style: AnnouncementStyle = 'static') =>
    request<SystemStatus>('POST', '/admin/announcement', token, { message, severity, style }),
  ackEvents: (token: string, ids: string[]) => request<{ ok: true }>('POST', '/events/ack', token, { ids }),
  adminEvents: (token: string) => request<{ batches: PushBatch[] }>('GET', '/admin/events', token),
  adminSendEvent: (token: string, event: { kind: PushedEventKind; target: 'all' | number; amount?: number; note: string; expiresInHours: number }) =>
    request<{ batches: PushBatch[] }>('POST', '/admin/events', token, event),
  adminCancelEvent: (token: string, batchId: string) => request<{ batches: PushBatch[] }>('DELETE', `/admin/events/${batchId}`, token),
  adminForceLogout: (token: string) => request<SystemStatus>('POST', '/admin/force-logout', token, {}),
  adminMaintenance: (token: string, maintenanceMode: boolean, maintenanceMessage: string) =>
    request<SystemStatus>('POST', '/admin/maintenance', token, { maintenanceMode, maintenanceMessage }),
  getSave: (token: string) =>
    request<{ save: unknown | null; updatedAt: number | null }>('GET', '/save', token),
  putSave: (token: string, save: unknown) =>
    request<{ ok: true; updatedAt: number }>('PUT', '/save', token, { save }),
  sendFeedback: (token: string, category: FeedbackCategory, message: string, companyName: string, gameContext: FeedbackContext) =>
    request<{ ok: true }>('POST', '/feedback', token, { category, message, companyName, gameContext }),
  adminFeedback: (token: string) => request<{ feedback: FeedbackMessage[]; unreadCount: number }>('GET', '/admin/feedback', token),
  adminSetFeedbackStatus: (token: string, id: string, status: FeedbackStatus) =>
    request<{ ok: true; unreadCount: number }>('PATCH', `/admin/feedback/${id}`, token, { status }),
  adminDeleteFeedback: (token: string, id: string) => request<{ ok: true; unreadCount: number }>('DELETE', `/admin/feedback/${id}`, token),
  adminUsers: (token: string) => request<{ users: AdminUser[] }>('GET', '/admin/users', token),
  adminResetPassword: (token: string, userId: number, newPassword: string) =>
    request<{ ok: true; username: string }>('POST', '/admin/reset-password', token, { userId, newPassword }),
  adminDeleteUser: (token: string, userId: number) =>
    request<{ ok: true; username: string }>('POST', '/admin/delete-user', token, { userId, confirm: 'CONFIRM DELETION' }),
};
