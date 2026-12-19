import fs from 'node:fs';
import path from 'node:path';
import { Hono } from 'hono';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApiApp } from './api/app.js';
import { createBot, createBotWebhook } from './bot/bot.js';
import { SessionStore, type StoreOptions } from './store/sessions.js';
import type { Bot } from 'grammy';

export interface ServerConfig {
  botToken?: string;
  publicUrl: string;
  webhookSecret?: string;
  allowDevAuth?: boolean;
  botUsername?: string;
  storeOptions?: StoreOptions;
  /** Абсолютный путь к собранному Mini App (web/dist). Если не задан или папки нет — статика не раздаётся. */
  webDistDir?: string;
}

export interface ServerInstance {
  app: Hono;
  store: SessionStore;
  bot: Bot | null;
  /** Регистрирует вебхук и кнопку меню в Telegram. Ошибки не роняют сервер. */
  configureBot: () => Promise<void>;
}

export function createServerApp(config: ServerConfig): ServerInstance {
  const store = new SessionStore(config.storeOptions);
  let botUsername: string | undefined = config.botUsername;
  const api = createApiApp({
    store,
    publicUrl: config.publicUrl,
    allowDevAuth: config.allowDevAuth,
    getBotUsername: () => botUsername,
    ...(config.botToken ? { botToken: config.botToken } : {}),
  });

  let bot: Bot | null = null;
  if (config.botToken) {
    bot = createBot(config.botToken, config.publicUrl);
  }

  const app = new Hono();
  app.route('/', api);

  app.all('/api/*', (c) => c.json({ error: 'Не найдено', code: 'NOT_FOUND' }, 404));

  if (bot) {
    const handler = createBotWebhook(bot, config.webhookSecret);
    app.post('/telegram/webhook', (c) => handler(c));
  }

  if (config.webDistDir && fs.existsSync(config.webDistDir)) {
    const root = path.relative(process.cwd(), config.webDistDir) || '.';
    app.use('*', serveStatic({ root }));
    app.get('*', serveStatic({ root, path: 'index.html' }));
  } else {
    app.get('/', (c) =>
      c.json({
        ok: true,
        service: 'cocktails-roulette',
        hint: 'Mini App не собран: выполните npm run build:web (или npm run build).',
      }),
    );
  }

  const configureBot = async (): Promise<void> => {
    if (!bot || !config.botToken) return;
    try {
      await bot.init();
      botUsername = bot.botInfo.username;
      const base = config.publicUrl.replace(/\/+$/, '');
      if (base.startsWith('https://')) {
        await bot.api.setWebhook(`${base}/telegram/webhook`, {
          ...(config.webhookSecret ? { secret_token: config.webhookSecret } : {}),
          allowed_updates: ['message'],
        });
        await bot.api
          .setChatMenuButton({
            menu_button: { type: 'web_app', text: 'Коктейльная рулетка', web_app: { url: base } },
          })
          .catch((err) => console.warn('[bot] setChatMenuButton failed:', err?.message ?? err));
      } else {
        console.warn('[bot] PUBLIC_URL не HTTPS — вебхук не зарегистрирован (нужен HTTPS-домен)');
      }
      await bot.api
        .setMyCommands([{ command: 'start', description: 'Открыть коктейльную рулетку' }])
        .catch(() => {});
      console.log(`[bot] ready as @${bot.botInfo.username}`);
    } catch (err) {
      console.error('[bot] configure failed:', err instanceof Error ? err.message : err);
    }
  };

  return { app, store, bot, configureBot };
}
