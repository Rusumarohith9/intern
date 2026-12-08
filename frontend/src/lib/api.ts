const rawBase = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
export const API_BASE = rawBase ? `${rawBase}/api` : '/api';

export function getToken(): string | null {
  return localStorage.getItem('internow_token');
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('internow_token', token);
  else localStorage.removeItem('internow_token');
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      msg = err.message || err.error || msg;
    } catch {
      // ignore json parse error
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}
