export interface TelegramWebApp {
  initData: string;
  initDataUnsafe?: {
    start_param?: string;
    user?: { id: number; first_name: string; last_name?: string; username?: string };
  };
  colorScheme?: 'light' | 'dark';
  ready(): void;
  expand(): void;
  close(): void;
  openTelegramLink?(url: string): void;
  openLink?(url: string): void;
  showConfirm?(message: string, callback: (confirmed: boolean) => void): void;
  HapticFeedback?: {
    impactOccurred(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'): void;
    notificationOccurred(type: 'error' | 'success' | 'warning'): void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export function getWebApp(): TelegramWebApp | undefined {
  return window.Telegram?.WebApp;
}

export function initTelegram(): void {
  const wa = getWebApp();
  if (!wa) return;
  try {
    wa.ready();
    wa.expand();
    if (wa.colorScheme) document.documentElement.dataset.theme = wa.colorScheme;
  } catch (err) {
    console.warn('[tg] init failed', err);
  }
}

export function haptic(kind: 'light' | 'medium' | 'success' | 'error' = 'light'): void {
  const hf = getWebApp()?.HapticFeedback;
  if (!hf) return;
  try {
    if (kind === 'success' || kind === 'error') hf.notificationOccurred(kind);
    else hf.impactOccurred(kind);
  } catch {
    /* ignore */
  }
}

export function readStartParam(): string | undefined {
  const fromInit = getWebApp()?.initDataUnsafe?.start_param;
  if (fromInit) return fromInit;
  const params = new URLSearchParams(window.location.search);
  return params.get('tgWebAppStartParam') ?? undefined;
}

/** `s_<sessionId>` → sessionId */
export function sessionIdFromStartParam(param: string | null | undefined): string | undefined {
  if (!param) return undefined;
  const m = /^s_([A-Za-z0-9_-]{4,32})$/.exec(param);
  return m?.[1];
}

export function confirmDialog(message: string): Promise<boolean> {
  const wa = getWebApp();
  if (wa?.showConfirm) {
    return new Promise((resolve) => {
      try {
        wa.showConfirm!(message, (ok) => resolve(Boolean(ok)));
      } catch {
        resolve(window.confirm(message));
      }
    });
  }
  return Promise.resolve(window.confirm(message));
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallback ниже */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function openTelegramShare(url: string, text: string): boolean {
  const wa = getWebApp();
  const share = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  if (wa?.openTelegramLink) {
    try {
      wa.openTelegramLink(share);
      return true;
    } catch {
      /* ignore */
    }
  }
  return false;
}
