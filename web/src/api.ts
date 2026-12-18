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

function devAuthHeader(): string {
  const params = new URLSearchParams(window.location.search);
  let raw = params.get('dev');
  if (raw) {
    try {
      localStorage.setItem(DEV_AUTH_KEY, raw);
    } catch {
      /* ignore */
    }
  } else {
    try {
      raw = localStorage.getItem(DEV_AUTH_KEY);
    } catch {
      raw = null;
    }
  }
  const value = raw ?? '1001:Аня';
  const idx = value.indexOf(':');
  const id = (idx === -1 ? value : value.slice(0, idx)).replace(/[^\d-]/g, '') || '1001';
  const name = idx === -1 ? '' : value.slice(idx + 1).trim();
  // Заголовки допускают только ISO-8859-1, поэтому имя кодируем в percent-encoding.
  return `tma-dev ${id}${name ? `:${encodeURIComponent(name)}` : ''}`;
}

function authHeader(): string {
  const initData = getWebApp()?.initData;
  if (initData) return `tma ${initData}`;
  // Локальная разработка/отладка вне Telegram: сервер примет tma-dev только при ALLOW_DEV_AUTH=1 или без BOT_TOKEN.
  return devAuthHeader();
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
