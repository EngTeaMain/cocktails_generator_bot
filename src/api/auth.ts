import { createHmac, timingSafeEqual } from 'node:crypto';
import type { TelegramProfile } from '../store/sessions.js';

export const INIT_DATA_MAX_AGE_SEC = 60 * 60;

interface RawUser {
  id?: unknown;
  first_name?: unknown;
  last_name?: unknown;
  username?: unknown;
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac('sha256', key).update(data).digest();
}

/**
 * Проверяет подпись Telegram WebApp initData.
 * Схема: secret = HMAC_SHA256("WebAppData", bot_token); hash = HMAC_SHA256(secret, data_check_string).
 */
export function validateInitData(
  initData: string,
  botToken: string,
  opts: { nowMs?: number; maxAgeSec?: number } = {},
): TelegramProfile | null {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/i.test(hash)) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .map(([k, v]) => [k, v] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const computed = hmacSha256(secret, dataCheckString);
  let expected: Buffer;
  try {
    expected = Buffer.from(hash, 'hex');
  } catch {
    return null;
  }
  if (expected.length !== computed.length || !timingSafeEqual(expected, computed)) return null;

  const authDate = Number(params.get('auth_date'));
  const nowSec = Math.floor((opts.nowMs ?? Date.now()) / 1000);
  const maxAge = opts.maxAgeSec ?? INIT_DATA_MAX_AGE_SEC;
  if (!Number.isFinite(authDate) || authDate <= 0) return null;
  if (nowSec - authDate > maxAge) return null;
  if (authDate - nowSec > 60) return null;

  const rawUser = params.get('user');
  if (!rawUser) return null;
  let user: RawUser;
  try {
    user = JSON.parse(rawUser) as RawUser;
  } catch {
    return null;
  }
  if (typeof user.id !== 'number' || !Number.isFinite(user.id)) return null;
  const firstName =
    typeof user.first_name === 'string' && user.first_name.trim()
      ? user.first_name.trim().slice(0, 64)
      : `Гость ${user.id}`;
  return {
    tgId: user.id,
    firstName,
    ...(typeof user.username === 'string' && user.username ? { username: user.username.slice(0, 64) } : {}),
  };
}

/** Dev-заголовок: `tma-dev <tgId>:<urlencoded name>`; имя необязательно. */
export function parseDevAuthHeader(value: string): TelegramProfile | null {
  const m = /^tma-dev\s+(-?\d+)(?::(\S*))?$/.exec(value.trim());
  if (!m) return null;
  const tgId = Number(m[1]);
  if (!Number.isSafeInteger(tgId)) return null;
  let firstName = `Гость ${tgId}`;
  if (m[2]) {
    try {
      const decoded = decodeURIComponent(m[2]).trim();
      if (decoded) firstName = decoded.slice(0, 64);
    } catch {
      /* оставляем имя по умолчанию */
    }
  }
  return { tgId, firstName };
}
