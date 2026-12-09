import { Platform } from 'react-native';
import { clearAuthTokens, getAuthTokens, saveAuthTokens } from './secureStorage';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000');

export class ApiError extends Error {
  status: number;
  code?: string;
  retryAfterSeconds?: number;
  suggestOcrFallback?: boolean;

  constructor(
    message: string,
    status: number,
    extra?: { code?: string; retryAfterSeconds?: number; suggestOcrFallback?: boolean }
  ) {
    super(message);
    this.status = status;
    this.code = extra?.code;
    this.retryAfterSeconds = extra?.retryAfterSeconds;
    this.suggestOcrFallback = extra?.suggestOcrFallback;
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const { refreshToken } = await getAuthTokens();
      if (!refreshToken) return null;
      const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        await clearAuthTokens();
        return null;
      }
      const data = (await res.json()) as { accessToken: string; refreshToken: string };
      await saveAuthTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    auth?: boolean;
  } = {}
): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const { accessToken } = await getAuthTokens();
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach INFOod server. Check your internet or local server.', 0, {
      code: 'NETWORK_ERROR',
    });
  }

  if (response.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    }
  }

  const json = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    throw new ApiError(
      String(json.error ?? `Request failed (${response.status})`),
      response.status,
      {
        code: typeof json.code === 'string' ? json.code : undefined,
        retryAfterSeconds: typeof json.retryAfterSeconds === 'number' ? json.retryAfterSeconds : undefined,
        suggestOcrFallback: Boolean(json.suggestOcrFallback),
      }
    );
  }

  return json as T;
}
