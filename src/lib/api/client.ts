import * as SecureStore from 'expo-secure-store';
import { ApiError } from '@/types/api';
import { API_URL } from '@/lib/config';

const ACCESS_TOKEN_KEY = 'internhub_access_token';
const REFRESH_TOKEN_KEY = 'internhub_refresh_token';

let accessToken: string | null = null;
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

type AccessTokenListener = (token: string | null) => void;
const listeners = new Set<AccessTokenListener>();

export function subscribeAccessToken(listener: AccessTokenListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(token: string | null) {
  listeners.forEach((l) => l(token));
}

export function getAccessToken(): string | null {
  return accessToken;
}

export async function setAccessToken(token: string | null): Promise<void> {
  accessToken = token;
  notify(token);
  if (token) {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  } else {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  }
}

export async function getStoredRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

async function setRefreshToken(token: string | null): Promise<void> {
  if (token) {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
  } else {
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  }
}

/** Parse refreshToken from Set-Cookie header(s) on auth responses */
export function extractRefreshTokenFromHeaders(headers: Headers): string | null {
  const raw = headers.get('set-cookie') ?? headers.get('Set-Cookie');
  if (!raw) return null;
  const match = raw.match(/refreshToken=([^;,\s]+)/);
  return match?.[1] ?? null;
}

export async function persistAuthFromResponse(
  access: string,
  headers: Headers,
): Promise<void> {
  await setAccessToken(access);
  const refresh = extractRefreshTokenFromHeaders(headers);
  if (refresh) await setRefreshToken(refresh);
}

export async function loadStoredSession(): Promise<string | null> {
  const stored = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  if (stored) {
    accessToken = stored;
    notify(stored);
  }
  return stored;
}

export async function clearSession(): Promise<void> {
  accessToken = null;
  notify(null);
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

async function parseBody<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as unknown as T;
  const text = await res.text();
  if (!text.trim()) return undefined as unknown as T;
  return JSON.parse(text) as T;
}

export async function refreshAccessToken(): Promise<string | null> {
  if (isRefreshing && refreshPromise) return refreshPromise;

  const refresh = await getStoredRefreshToken();
  if (!refresh) {
    await clearSession();
    return null;
  }

  isRefreshing = true;
  refreshPromise = fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { Cookie: `refreshToken=${refresh}` },
  })
    .then(async (res) => {
      if (!res.ok) {
        await clearSession();
        return null;
      }
      const data = (await res.json()) as { accessToken: string };
      await persistAuthFromResponse(data.accessToken, res.headers);
      return data.accessToken;
    })
    .catch(async () => {
      await clearSession();
      return null;
    })
    .finally(() => {
      isRefreshing = false;
      refreshPromise = null;
    });

  return refreshPromise;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 401 && path !== '/auth/refresh') {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      res = await fetch(`${API_URL}${path}`, { ...options, headers });
    } else {
      throw { statusCode: 401, message: 'Unauthorized' } as ApiError;
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw { statusCode: res.status, ...err } as ApiError;
  }

  return parseBody<T>(res);
}

export async function authFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<{ data: T; headers: Headers }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw { statusCode: res.status, ...err } as ApiError;
  }

  const data = await parseBody<T>(res);
  return { data, headers: res.headers };
}
