import type { SessionResponse } from '../../src/api/app.js';
import type { SpinMode, SpinResult } from '../../src/store/sessions.js';
import { getWebApp } from './telegram.js';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const DEV_AUTH_KEY = 'cocktails.devAuth';

function authHeader(): string {
  const initData = getWebApp()?.initData;
  if (initData) return `tma ${initData}`;
  // Локальная разработка/отладка вне Telegram: сервер примет tma-dev только при ALLOW_DEV_AUTH=1 или без BOT_TOKEN.
  const params = new URLSearchParams(window.location.search);
  let dev = params.get('dev');
  if (dev) {
    try {
      localStorage.setItem(DEV_AUTH_KEY, dev);
    } catch {
      /* ignore */
    }
  } else {
    try {
      dev = localStorage.getItem(DEV_AUTH_KEY);
    } catch {
      dev = null;
    }
  }
  return `tma-dev ${dev ?? '1001:Аня'}`;
}

async function request<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: init.method ?? 'GET',
      headers: {
        authorization: authHeader(),
        ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
      },
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.');
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* тело не JSON */
  }
  if (!res.ok) {
    const body = (data ?? {}) as { error?: string; code?: string };
    throw new ApiError(res.status, body.code ?? 'ERROR', body.error ?? `Ошибка сервера (${res.status})`);
  }
  return data as T;
}

async function session<T extends { session: SessionResponse }>(path: string, init?: { method?: string; body?: unknown }): Promise<SessionResponse> {
  return (await request<T>(path, init)).session;
}

export const api = {
  createSession: () => session<{ session: SessionResponse }>('/api/sessions', { method: 'POST' }),
  joinSession: (id: string) => session<{ session: SessionResponse }>(`/api/sessions/${encodeURIComponent(id)}/join`, { method: 'POST' }),
  getSession: (id: string) => session<{ session: SessionResponse }>(`/api/sessions/${encodeURIComponent(id)}`),
  spin: (id: string) => request<{ spin: SpinResult; session: SessionResponse }>(`/api/sessions/${encodeURIComponent(id)}/spin`, { method: 'POST' }),
  setMode: (id: string, mode: SpinMode) =>
    session<{ session: SessionResponse }>(`/api/sessions/${encodeURIComponent(id)}/mode`, { method: 'POST', body: { mode } }),
  startVoting: (id: string) => session<{ session: SessionResponse }>(`/api/sessions/${encodeURIComponent(id)}/start-voting`, { method: 'POST' }),
  vote: (id: string, keys: string[]) =>
    session<{ session: SessionResponse }>(`/api/sessions/${encodeURIComponent(id)}/vote`, { method: 'POST', body: { keys } }),
  finish: (id: string) => session<{ session: SessionResponse }>(`/api/sessions/${encodeURIComponent(id)}/finish`, { method: 'POST' }),
};
