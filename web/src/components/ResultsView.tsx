import type { SessionResponse } from '../../../src/api/app.js';
import { CocktailCard } from './CocktailCard.js';
import { Icon, IconFrame, Ornament } from './ArtDeco.js';

export interface ResultsViewProps {
  session: SessionResponse;
  busy: string | null;
  onNewSession: () => void;
  onShareResults: () => void;
}

export function ResultsView({ session, busy, onNewSession, onShareResults }: ResultsViewProps) {
  const results = session.results ?? [];
  const totalVotes = results.reduce((sum, r) => sum + r.votes, 0);
  const leaders = results.filter((r) => r.votes === results[0]?.votes && r.votes > 0);
  const noVotes = totalVotes === 0;

  return (
    <div className="view results-view">
      <div className="results-hero">
        <IconFrame>
          <Icon name="trophy" size={40} />
        </IconFrame>
        <div className="hero-eyebrow">Финал вечера</div>
        <h2>Итоги голосования</h2>
        <Ornament />
        <p className="hint">
          {noVotes
            ? 'Никто не успел проголосовать — показываем всё, что было в пуле.'
            : leaders.length > 1
              ? 'Победители делят первое место.'
              : `Победитель: ${leaders[0]?.cocktail.name ?? ''}`}
        </p>
      </div>

      {noVotes ? (
        <div className="banner">Голосов нет. В следующий раз дайте всем время выбрать любимчиков.</div>
      ) : null}

      <div className="pool-cards">
        {results.map((item) => (
          <CocktailCard
            key={item.key}
            cocktail={item.cocktail}
            author={item.addedBy.firstName}
            rank={item.rank}
            votes={item.votes}
            votedByMe={item.votedByMe}
            highlight={item.rank === 1 && item.votes > 0}
          />
        ))}
      </div>

      <div className="row gap results-actions">
        <button className="btn secondary" onClick={onShareResults}>
          <Icon name="share" />
          Поделиться
        </button>
        <button className="btn primary" onClick={onNewSession} disabled={busy !== null}>
          <Icon name="plus" />
          {busy === 'create' ? 'Создаём…' : 'Новая сессия'}
        </button>
      </div>

      <p className="hint center">
        Рецепты можно готовить дома или заказать в баре. Сессия останется доступной по ссылке ещё 12 часов.
      </p>
    </div>
  );
}
