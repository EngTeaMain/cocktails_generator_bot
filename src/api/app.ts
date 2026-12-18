import { Hono } from 'hono';
import { z } from 'zod';
import { AppError } from '../core/errors.js';
import type { SessionState, SessionStore, SpinMode, TelegramProfile } from '../store/sessions.js';
import { SPIN_MODES } from '../store/sessions.js';
import { parseDevAuthHeader, validateInitData } from './auth.js';

export interface ApiDeps {
  store: SessionStore;
  botToken?: string;
  publicUrl?: string;
  allowDevAuth?: boolean;
  getBotUsername?: () => string | undefined;
  now?: () => number;
}

type AppEnv = { Variables: { user: TelegramProfile } };

const modeSchema = z.object({ mode: z.enum(SPIN_MODES as unknown as [SpinMode, ...SpinMode[]]) });
const voteSchema = z.object({ keys: z.array(z.string().min(1)).min(1).max(3) });

export type SessionResponse = SessionState & { inviteLink: string };

export function createApiApp(deps: ApiDeps): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  const { store } = deps;
  const now = deps.now ?? Date.now;

  const inviteLink = (id: string): string => {
    const username = deps.getBotUsername?.();
    if (username) return `https://t.me/${username}?startapp=s_${id}`;
    const base = (deps.publicUrl ?? '').replace(/\/+$/, '');
    return `${base}/?s=${id}`;
  };
  const withInvite = (state: SessionState): SessionResponse => ({ ...state, inviteLink: inviteLink(state.id) });

  async function parseBody<T>(req: Request, schema: z.ZodType<T>): Promise<T> {
    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      throw new AppError(400, 'BAD_REQUEST', 'Ожидался JSON в теле запроса');
    }
    const parsed = schema.safeParse(raw);
    if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Некорректные данные запроса');
    return parsed.data;
  }

  app.get('/health', (c) => c.json({ ok: true, sessions: store.size, ts: now() }));

  // Авторизация Mini App: initData из Telegram (или dev-заголовок, если разрешён).
  app.use('/api/*', async (c, next) => {
    const header = c.req.header('authorization') ?? '';
    let profile: TelegramProfile | null = null;
    if (header.startsWith('tma ') && deps.botToken) {
      profile = validateInitData(header.slice(4).trim(), deps.botToken, { nowMs: now() });
    } else if (header.startsWith('tma-dev ') && (deps.allowDevAuth || !deps.botToken)) {
      profile = parseDevAuthHeader(header);
    }
    if (!profile) {
      throw new AppError(401, 'UNAUTHORIZED', 'Не удалось подтвердить данные Telegram. Откройте приложение через Telegram.');
    }
    c.set('user', profile);
    await next();
  });

  app.post('/api/sessions', (c) => {
    const user = c.get('user');
    const state = store.createSession(user);
    return c.json({ session: withInvite(state) }, 201);
  });

  app.post('/api/sessions/:id/join', (c) => {
    const state = store.joinSession(c.req.param('id'), c.get('user'));
    return c.json({ session: withInvite(state) });
  });

  app.get('/api/sessions/:id', (c) => {
    const state = store.getState(c.req.param('id'), c.get('user').tgId);
    return c.json({ session: withInvite(state) });
  });

  app.post('/api/sessions/:id/spin', (c) => {
    const tgId = c.get('user').tgId;
    const id = c.req.param('id');
    const spin = store.spin(id, tgId);
    const state = store.getState(id, tgId);
    return c.json({ spin, session: withInvite(state) });
  });

  app.post('/api/sessions/:id/mode', async (c) => {
    const tgId = c.get('user').tgId;
    const id = c.req.param('id');
    const { mode } = await parseBody(c.req.raw, modeSchema);
    const state = store.setMode(id, tgId, mode);
    return c.json({ session: withInvite(state) });
  });

  app.post('/api/sessions/:id/start-voting', (c) => {
    const state = store.startVoting(c.req.param('id'), c.get('user').tgId);
    return c.json({ session: withInvite(state) });
  });

  app.post('/api/sessions/:id/vote', async (c) => {
    const tgId = c.get('user').tgId;
    const id = c.req.param('id');
    const { keys } = await parseBody(c.req.raw, voteSchema);
    const state = store.vote(id, tgId, keys);
    return c.json({ session: withInvite(state) });
  });

  app.post('/api/sessions/:id/finish', (c) => {
    const state = store.finish(c.req.param('id'), c.get('user').tgId);
    return c.json({ session: withInvite(state) });
  });

  app.get('/api/sessions/:id/results', (c) => {
    const state = store.getResults(c.req.param('id'), c.get('user').tgId);
    return c.json({ session: withInvite(state), results: state.results ?? [] });
  });

  app.onError((err, c) => {
    if (err instanceof AppError) {
      return c.json({ error: err.message, code: err.code }, err.status);
    }
    console.error('[api] unhandled error', err);
    return c.json({ error: 'Внутренняя ошибка сервера', code: 'INTERNAL' }, 500);
  });

  return app;
}
