import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '@hono/node-server';
import { createServerApp } from './server.js';

function normalizePublicUrl(raw: string | undefined, port: number): string {
  const value = (raw ?? '').trim().replace(/\/+$/, '');
  if (!value) return `http://localhost:${port}`;
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

const port = Number(process.env.PORT ?? 3000);
const publicUrl = normalizePublicUrl(process.env.PUBLIC_URL ?? process.env.DOMAIN, port);
const botToken = process.env.BOT_TOKEN?.trim() || undefined;
const webhookSecret = process.env.WEBHOOK_SECRET?.trim() || undefined;
const allowDevAuth = process.env.ALLOW_DEV_AUTH === '1' || process.env.ALLOW_DEV_AUTH === 'true';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webDistDir = path.join(rootDir, 'web', 'dist');

const { app, store, configureBot } = createServerApp({
  publicUrl,
  webDistDir,
  allowDevAuth,
  ...(botToken ? { botToken } : {}),
  ...(webhookSecret ? { webhookSecret } : {}),
  ...(process.env.BOT_USERNAME ? { botUsername: process.env.BOT_USERNAME } : {}),
});

store.startCleanup();

const server = serve({ fetch: app.fetch, port, hostname: '0.0.0.0' }, (info) => {
  console.log(`[server] listening on http://0.0.0.0:${info.port} (public: ${publicUrl})`);
  if (!botToken) console.warn('[server] BOT_TOKEN не задан: бот и проверка initData отключены');
});

void configureBot();

function shutdown(signal: string) {
  console.log(`[server] ${signal}, shutting down`);
  store.stopCleanup();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
