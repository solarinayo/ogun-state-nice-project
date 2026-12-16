import { API_URL, TOKEN_KEY } from '@/lib/config';
import type { ApiErrorBody, AuthResponse, RoleName, User } from '@/types';

export class ApiRequestError extends Error {
  status: number;
  details?: { path: string; message: string }[];
  constructor(status: number, message: string, details?: { path: string; message: string }[]) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const getToken = () =>
  typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => window.localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => window.localStorage.removeItem(TOKEN_KEY);

// One place for every call to the backend. Feature code (services/equipment.ts etc.)
// should use this instead of calling fetch directly.
const REQUEST_TIMEOUT_MS = 25_000;

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    signal: options.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const body = data as ApiErrorBody | null;
    const vercelProtection =
      data &&
      typeof data === 'object' &&
      'message' in data &&
      String((data as { message?: string }).message).includes('Vercel Authentication');
    const message = vercelProtection
      ? 'This preview is protected by Vercel login. Sign in to Vercel in this browser, or turn off Deployment Protection for public demos.'
      : body?.error?.message || 'Request failed';
    throw new ApiRequestError(res.status, message, body?.error?.details);
  }
  return data as T;
}

// ---- Auth (these endpoints already exist in the backend) ----

export const register = (input: {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  roles: RoleName[];
  onboarding?: Record<string, unknown>;
}) => api<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(input) });

export const login = (email: string, password: string) =>
  api<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const loginWithGoogle = (id_token: string, roles?: RoleName[]) =>
  api<AuthResponse>('/auth/google', {
    method: 'POST',
    body: JSON.stringify(roles?.length ? { id_token, roles } : { id_token }),
  });

export const getMe = () => api<{ user: User }>('/auth/me');
