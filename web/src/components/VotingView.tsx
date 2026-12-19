import { useEffect, useState } from 'react';
import type { SessionResponse } from '../../../src/api/app.js';
import { MAX_VOTES } from '../../../src/core/types.js';
import { CocktailCard } from './CocktailCard.js';
import { Participants } from './Participants.js';
import { Icon } from './ArtDeco.js';

export interface VotingViewProps {
  session: SessionResponse;
  busy: string | null;
  onVote: (keys: string[]) => Promise<boolean>;
  onFinish: () => void;
}

export function VotingView({ session, busy, onVote, onFinish }: VotingViewProps) {
  const hasVoted = session.myVote.length > 0;
  const [selected, setSelected] = useState<string[]>(hasVoted ? session.myVote : []);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (hasVoted) setSelected(session.myVote);
  }, [hasVoted, session.myVote.join('|')]);

  const toggle = (key: string) => {
    if (hasVoted || busy !== null) return;
    setLocalError(null);
    setSelected((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      if (prev.length >= MAX_VOTES) {
        setLocalError(`Можно выбрать не больше ${MAX_VOTES} коктейлей. Сними галочку, чтобы выбрать другой.`);
        return prev;
      }
      return [...prev, key];
    });
  };

  const submit = async () => {
    if (selected.length === 0) return;
    const ok = await onVote(selected);
    if (!ok) setLocalError('Не удалось отправить голос. Попробуйте ещё раз.');
  };

  const total = session.votersCount || session.participants.length;
  const progress = total > 0 ? Math.round((session.votedCount / total) * 100) : 0;

  return (
    <div className="view voting-view">
      <section className="card">
        <div className="section-head">
          <div className="card-label">Голосование</div>
          <span className="progress-count">
            {session.votedCount} из {total}
          </span>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={session.votedCount}>
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <div className="participants-wrap">
          <Participants session={session} />
        </div>
      </section>

      {hasVoted ? (
        <div className="banner ok">
          <Icon name="check" size={16} />
          <span>Ваш голос отправлен. Ждём остальных участников…</span>
        </div>
      ) : (
        <div className="banner">
          Отметь до {MAX_VOTES} коктейлей, которые понравились больше всего. Голос нельзя изменить после отправки.
          Голосовать за свои коктейли можно.
        </div>
      )}

      <div className="pool-cards">
        {session.pool.map((item) => {
          const isSelected = hasVoted ? session.myVote.includes(item.key) : selected.includes(item.key);
          const disabled = hasVoted || (selected.length >= MAX_VOTES && !selected.includes(item.key));
          return (
            <CocktailCard
              key={item.key}
              cocktail={item.cocktail}
              author={item.addedBy.firstName}
              selectable
              selected={isSelected}
              disabled={disabled}
              onToggle={() => toggle(item.key)}
            />
          );
        })}
      </div>

      {localError ? <div className="banner error">{localError}</div> : null}

      {!hasVoted ? (
        <div className="sticky-action">
          <div className="sticky-info">
            Выбрано: {selected.length} из {MAX_VOTES}
          </div>
          <button
            className="btn primary big"
            onClick={submit}
            disabled={busy !== null || selected.length === 0}
          >
            {busy === 'vote' ? 'Отправляем…' : 'Отправить голос'}
          </button>
        </div>
      ) : null}

      {session.canFinish ? (
        <div className="finish-wrap">
          <button className="btn ghost danger" onClick={onFinish} disabled={busy !== null}>
            <Icon name="flag" />
            {busy === 'finish' ? 'Завершаем…' : 'Завершить досрочно'}
          </button>
          <p className="hint center">Доступно только создателю сессии. Голоса, отправленные к этому моменту, сохранятся.</p>
        </div>
      ) : (
        <p className="hint center">Итоги появятся автоматически, когда проголосуют все участники.</p>
      )}
    </div>
  );
}
