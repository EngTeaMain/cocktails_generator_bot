import { useEffect, useRef } from 'react';
import type { Cocktail } from '../../../src/core/types.js';
import type { SessionResponse } from '../../../src/api/app.js';
import type { SpinMode } from '../../../src/store/sessions.js';
import { CocktailCard } from './CocktailCard.js';
import { CocktailArt } from './CocktailArt.js';
import { Participants } from './Participants.js';
import { Icon } from './ArtDeco.js';
import { visualForCocktail } from '../visual.js';

const MODES: Array<{ id: SpinMode; label: string; hint: string }> = [
  { id: 'mix', label: 'Микс', hint: '50/50: половина классики, половина новинок от генератора' },
  { id: 'classic', label: 'Классика', hint: 'Только проверенные классические рецепты' },
  { id: 'generated', label: 'Придумать новый', hint: 'Генератор соберёт новый рецепт из знакомых ингредиентов' },
];

export interface SpinViewProps {
  session: SessionResponse;
  lastSpin: Cocktail | null;
  busy: string | null;
  onSpin: () => void;
  onMode: (mode: SpinMode) => void;
  onStartVoting: () => void;
  onShare: () => void;
  onCopy: () => void;
}

export function SpinView({ session, lastSpin, busy, onSpin, onMode, onStartVoting, onShare, onCopy }: SpinViewProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const currentMode = MODES.find((m) => m.id === session.mode) ?? MODES[0]!;
  const spinning = busy === 'spin';
  const pool = session.pool;

  useEffect(() => {
    if (lastSpin && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [lastSpin]);

  return (
    <div className="view spin-view">
      <section className="card invite-card">
        <div className="invite-text">
          <div className="card-label">Приглашение</div>
          <div className="invite-title">Позови друзей в сессию</div>
          <div className="hint">Каждый, кто зайдёт по ссылке до старта голосования, сможет крутить рулетку и голосовать.</div>
        </div>
        <div className="row gap">
          <button className="btn secondary" onClick={onShare}>
            <Icon name="share" />
            Поделиться
          </button>
          <button className="btn ghost" onClick={onCopy}>
            <Icon name="copy" />
            Копировать
          </button>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <div className="card-label">Участники · {session.participants.length}</div>
        </div>
        <Participants session={session} />
      </section>

      <section className="card">
        <div className="card-label">Режим рулетки</div>
        <div className="segmented" role="radiogroup" aria-label="Режим рулетки">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={session.mode === m.id}
              className={`segment ${session.mode === m.id ? 'is-active' : ''}`}
              disabled={busy !== null}
              onClick={() => onMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="hint mode-hint">{currentMode.hint}</p>
      </section>

      <button className="btn primary big roulette-btn" onClick={onSpin} disabled={busy !== null}>
        <Icon name="dice" size={20} />
        {spinning ? 'Крутим…' : 'Крутить рулетку'}
      </button>

      {lastSpin ? (
        <section className="card result-card" ref={cardRef}>
          <div className="section-head">
            <div className="card-label">Выпало</div>
            <span className="added-note">
              <Icon name="check" size={14} />
              в общем пуле
            </span>
          </div>
          <CocktailCard cocktail={lastSpin} />
        </section>
      ) : null}

      <section className="card">
        <div className="section-head">
          <div className="card-label">Общий пул · {pool.length}</div>
        </div>
        {pool.length === 0 ? (
          <p className="hint">Пока пусто. Крути рулетку — всё выпавшее попадёт сюда и будет участвовать в голосовании.</p>
        ) : (
          <ul className="pool-list">
            {pool.map((item, idx) => (
              <li key={item.key} className="pool-row">
                <span className="pool-index">{String(idx + 1).padStart(2, '0')}</span>
                <span className="pool-art" aria-hidden="true">
                  <CocktailArt spec={visualForCocktail(item.cocktail)} className="pool-art-svg" />
                </span>
                <div className="pool-row-main">
                  <span className="pool-name">{item.cocktail.name}</span>
                  <span className="pool-sub">
                    <span className={`badge ${item.cocktail.source}`}>
                      {item.cocktail.source === 'classic' ? 'Классика' : 'Новинка'}
                    </span>
                    <span className="hint">от {item.addedBy.firstName}</span>
                  </span>
                </div>
                {item.cocktail.abv ? <span className="pool-abv">{item.cocktail.abv}%</span> : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <button className="btn accent big" onClick={onStartVoting} disabled={busy !== null || pool.length === 0}>
        <Icon name="ballot" />
        {busy === 'start-voting' ? 'Запускаем…' : 'Начать голосование'}
      </button>
      <p className="hint center">
        {pool.length === 0
          ? 'Голосование станет доступно, когда в пуле появится хотя бы один коктейль.'
          : 'После старта рулетка остановится, а новые участники не смогут присоединиться.'}
      </p>
    </div>
  );
}
