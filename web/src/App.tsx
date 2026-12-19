import { useCallback, useEffect, useRef, useState } from 'react';
import type { Cocktail } from '../../src/core/types.js';
import type { SessionResponse } from '../../src/api/app.js';
import type { SpinMode } from '../../src/store/sessions.js';
import { ApiError, api } from './api.js';
import {
  confirmDialog,
  copyText,
  getWebApp,
  haptic,
  openTelegramShare,
  readStartParam,
  sessionIdFromStartParam,
} from './telegram.js';
import { HomeView } from './components/HomeView.js';
import { SpinView } from './components/SpinView.js';
import { VotingView } from './components/VotingView.js';
import { ResultsView } from './components/ResultsView.js';
import { DecoMark, Icon, IconFrame, Ornament } from './components/ArtDeco.js';
import { votesLabel } from './format.js';

const STORAGE_KEY = 'cocktails.sessionId';

function loadStoredSession(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeSessionId(id: string | null): void {
  try {
    if (id) localStorage.setItem(STORAGE_KEY, id);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

const PHASE_LABEL: Record<SessionResponse['phase'], string> = {
  spinning: 'Рулетка',
  voting: 'Голосование',
  results: 'Итоги',
};

type Screen = 'loading' | 'home' | 'session' | 'error';

export default function App() {
  const [screen, setScreen] = useState<Screen>('loading');
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [lastSpin, setLastSpin] = useState<Cocktail | null>(null);
  const [errorText, setErrorText] = useState<string>('');
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const bootedRef = useRef(false);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const failSession = useCallback((message: string) => {
    setSession(null);
    setLastSpin(null);
    storeSessionId(null);
    setErrorText(message);
    setScreen('error');
  }, []);

  const handleError = useCallback(
    (err: unknown, fatal = true): string => {
      if (err instanceof ApiError) {
        const sessionGone = err.code === 'SESSION_NOT_FOUND' || err.code === 'NOT_PARTICIPANT';
        if (fatal && sessionGone) {
          failSession(
            err.code === 'SESSION_NOT_FOUND'
              ? 'Сессия не найдена или уже истекла (сессии живут 12 часов, а рестарт сервера их очищает).'
              : 'Вы не участник этой сессии.',
          );
        }
        return err.message;
      }
      console.error(err);
      return 'Что-то пошло не так. Попробуйте ещё раз.';
    },
    [failSession],
  );

  // Первичная загрузка: startapp-параметр / ?s= / сохранённая сессия.
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const fromStart = sessionIdFromStartParam(readStartParam());
      const fromQuery = sessionIdFromStartParam(
        params.get('s') ? `s_${params.get('s')}` : undefined,
      );
      const stored = loadStoredSession();
      const target = fromStart ?? fromQuery ?? stored;
      const fromLink = Boolean(fromStart ?? fromQuery);
      if (!target) {
        setScreen('home');
        return;
      }
      try {
        let s: SessionResponse;
        try {
          s = await api.joinSession(target);
        } catch (err) {
          // Возможно, пользователь уже в сессии, а фаза уже не spinning — join сам вернёт состояние участника,
          // поэтому сюда попадаем только если сессия закрыта для новых участников.
          throw err;
        }
        setSession(s);
        storeSessionId(target);
        setScreen('session');
        return;
      } catch (err) {
        if (fromLink) {
          setErrorText(handleError(err, false));
          setScreen('error');
        } else {
          storeSessionId(null);
          setScreen('home');
        }
      }
    })();
  }, [handleError]);

  // Polling состояния, пока не финальные итоги.
  const sessionId = session?.id;
  const phase = session?.phase;
  useEffect(() => {
    if (screen !== 'session' || !sessionId || phase === 'results') return;
    let cancelled = false;
    const tick = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const s = await api.getSession(sessionId);
        if (!cancelled) setSession(s);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && (err.code === 'SESSION_NOT_FOUND' || err.code === 'NOT_PARTICIPANT')) {
          handleError(err);
        }
      }
    };
    const timer = window.setInterval(tick, 2500);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [screen, sessionId, phase, handleError]);

  const act = useCallback(
    async <T,>(key: string, fn: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false }> => {
      if (busy) return { ok: false };
      setBusy(key);
      try {
        return { ok: true, value: await fn() };
      } catch (err) {
        const message = handleError(err);
        if (screen !== 'error') showToast(message);
        return { ok: false };
      } finally {
        setBusy(null);
      }
    },
    [busy, handleError, screen, showToast],
  );

  const createAndEnter = useCallback(async () => {
    const res = await act('create', () => api.createSession());
    if (!res.ok) return;
    setLastSpin(null);
    setSession(res.value);
    storeSessionId(res.value.id);
    setScreen('session');
  }, [act]);

  const handleSpin = useCallback(async () => {
    if (!session) return;
    const res = await act('spin', () => api.spin(session.id));
    if (!res.ok) return;
    setLastSpin(res.value.spin.cocktail);
    setSession(res.value.session);
    haptic('medium');
  }, [act, session]);

  const handleMode = useCallback(
    async (mode: SpinMode) => {
      if (!session || session.mode === mode) return;
      const res = await act('mode', () => api.setMode(session.id, mode));
      if (res.ok) {
        setSession(res.value);
        haptic('light');
      }
    },
    [act, session],
  );

  const handleStartVoting = useCallback(async () => {
    if (!session) return;
    const ok = await confirmDialog(
      'Начать голосование? Рулетка остановится, новые участники не смогут присоединиться, а все выпавшие коктейли попадут на голосование.',
    );
    if (!ok) return;
    const res = await act('start-voting', () => api.startVoting(session.id));
    if (res.ok) {
      setSession(res.value);
      haptic('success');
    }
  }, [act, session]);

  const handleVote = useCallback(
    async (keys: string[]): Promise<boolean> => {
      if (!session) return false;
      const res = await act('vote', () => api.vote(session.id, keys));
      if (!res.ok) return false;
      setSession(res.value);
      haptic('success');
      return true;
    },
    [act, session],
  );

  const handleFinish = useCallback(async () => {
    if (!session) return;
    const message =
      session.myVote.length === 0
        ? 'Завершить голосование досрочно? Вы ещё не отправили свой голос — он не будет учтён. Голоса остальных сохранятся.'
        : 'Завершить голосование досрочно? Участники, которые ещё не проголосовали, не успеют отправить голос.';
    const ok = await confirmDialog(message);
    if (!ok) return;
    const res = await act('finish', () => api.finish(session.id));
    if (res.ok) {
      setSession(res.value);
      haptic('success');
    }
  }, [act, session]);

  const shareInvite = useCallback(async () => {
    if (!session) return;
    const text = 'Присоединяйся к коктейльной рулетке! Крутим коктейли и выбираем лучший.';
    if (openTelegramShare(session.inviteLink, text)) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Коктейльная рулетка', text, url: session.inviteLink });
        return;
      } catch {
        /* пользователь отменил или share недоступен */
      }
    }
    const copied = await copyText(session.inviteLink);
    showToast(copied ? 'Ссылка-приглашение скопирована' : session.inviteLink);
  }, [session, showToast]);

  const copyInvite = useCallback(async () => {
    if (!session) return;
    const copied = await copyText(session.inviteLink);
    showToast(copied ? 'Ссылка-приглашение скопирована' : 'Не удалось скопировать ссылку');
    haptic('light');
  }, [session, showToast]);

  const shareResults = useCallback(async () => {
    if (!session?.results) return;
    const lines = session.results
      .filter((r) => r.votes > 0)
      .slice(0, 10)
      .map((r) => `${r.rank}. ${r.cocktail.name} — ${votesLabel(r.votes)}`);
    const text = ['Итоги коктейльной рулетки', ...(lines.length ? lines : ['Голосов нет, но коктейли удались!'])].join(
      '\n',
    );
    if (openTelegramShare(session.inviteLink, text)) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Итоги коктейльной рулетки', text });
        return;
      } catch {
        /* ignore */
      }
    }
    const copied = await copyText(text);
    showToast(copied ? 'Итоги скопированы' : 'Не удалось поделиться');
  }, [session, showToast]);

  const goHome = useCallback(() => {
    setSession(null);
    setLastSpin(null);
    setErrorText('');
    storeSessionId(null);
    setScreen('home');
  }, []);

  if (screen === 'loading') {
    return (
      <div className="screen center-screen">
        <div className="spinner" aria-hidden="true" />
        <p className="hint">Загружаем рулетку…</p>
      </div>
    );
  }

  if (screen === 'error') {
    return (
      <div className="screen center-screen">
        <IconFrame>
          <Icon name="diamond" size={40} />
        </IconFrame>
        <div className="hero-eyebrow">Осечка вечера</div>
        <h2>Не получилось открыть сессию</h2>
        <Ornament />
        <p className="hint center">{errorText}</p>
        <button className="btn primary big" onClick={goHome}>
          На главную
        </button>
        <p className="disclaimer">18+ Алкоголь только для совершеннолетних. Пейте ответственно.</p>
      </div>
    );
  }

  if (screen === 'home' || !session) {
    return (
      <>
        <HomeView busy={busy === 'create'} onCreate={() => void createAndEnter()} />
        {toast ? <div className="toast">{toast}</div> : null}
      </>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <DecoMark className="brand-mark" />
          <span className="brand-name">Коктейльная рулетка</span>
        </div>
        <span className={`phase-chip phase-${session.phase}`}>{PHASE_LABEL[session.phase]}</span>
      </header>

      {session.phase === 'spinning' ? (
        <SpinView
          session={session}
          lastSpin={lastSpin}
          busy={busy}
          onSpin={() => void handleSpin()}
          onMode={(mode) => void handleMode(mode)}
          onStartVoting={() => void handleStartVoting()}
          onShare={() => void shareInvite()}
          onCopy={() => void copyInvite()}
        />
      ) : null}

      {session.phase === 'voting' ? (
        <VotingView
          session={session}
          busy={busy}
          onVote={handleVote}
          onFinish={() => void handleFinish()}
        />
      ) : null}

      {session.phase === 'results' ? (
        <ResultsView
          session={session}
          busy={busy}
          onNewSession={() => void createAndEnter()}
          onShareResults={() => void shareResults()}
        />
      ) : null}

      <footer className="footer">
        18+ Алкоголь только для совершеннолетних. Пейте ответственно.
        {getWebApp()?.initData ? null : ' Локальный режим разработки.'}
      </footer>
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}
