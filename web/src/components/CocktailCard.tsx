import { METHOD_LABELS, METHOD_STEPS, type Cocktail } from '../../../src/core/types.js';
import { votesLabel } from '../format.js';
import { visualForCocktail } from '../visual.js';
import { CocktailArt } from './CocktailArt.js';
import { Icon } from './ArtDeco.js';

export interface CocktailCardProps {
  cocktail: Cocktail;
  author?: string;
  rank?: number;
  votes?: number;
  votedByMe?: boolean;
  selectable?: boolean;
  selected?: boolean;
  disabled?: boolean;
  onToggle?: () => void;
  highlight?: boolean;
  compactMeta?: boolean;
}

function rankLabel(rank: number): string {
  if (rank === 1) return 'I';
  if (rank === 2) return 'II';
  if (rank === 3) return 'III';
  return String(rank);
}

export function CocktailCard({
  cocktail,
  author,
  rank,
  votes,
  votedByMe,
  selectable = false,
  selected = false,
  disabled = false,
  onToggle,
  highlight = false,
}: CocktailCardProps) {
  const clickable = selectable && !disabled && onToggle;
  return (
    <article
      className={[
        'card',
        'cocktail',
        selected ? 'is-selected' : '',
        highlight ? 'is-top' : '',
        selectable ? 'is-selectable' : '',
        disabled && selectable && !selected ? 'is-dimmed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={clickable ? onToggle : undefined}
      role={selectable ? 'checkbox' : undefined}
      aria-checked={selectable ? selected : undefined}
      tabIndex={selectable && !disabled ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                onToggle();
              }
            }
          : undefined
      }
    >
      <header className="cocktail-head">
        {rank !== undefined ? <span className={`rank rank-${Math.min(rank, 4)}`}>{rankLabel(rank)}</span> : null}
        <div className="cocktail-title">
          <h3>{cocktail.name}</h3>
          <div className="badges">
            <span className={`badge ${cocktail.source}`}>{cocktail.source === 'classic' ? 'Классика' : 'Новинка'}</span>
            {cocktail.abv ? <span className="badge subtle">{cocktail.abv}% об.</span> : null}
            {author ? <span className="badge subtle">от {author}</span> : null}
            {votedByMe ? <span className="badge subtle">ваш выбор</span> : null}
          </div>
        </div>
        {selectable ? (
          <span className={`check ${selected ? 'on' : ''}`} aria-hidden="true">
            {selected ? <Icon name="check" size={15} /> : null}
          </span>
        ) : votes !== undefined ? (
          <span className="votes-pill">{votesLabel(votes)}</span>
        ) : null}
      </header>

      <div className="cocktail-art" aria-hidden="true">
        <CocktailArt spec={visualForCocktail(cocktail)} className="cocktail-art-svg" />
      </div>

      <ul className="ingredients">
        {cocktail.ingredients.map((ing, idx) => (
          <li key={`${ing.name}-${idx}`}>
            <span>{ing.name}</span>
            <span className="amount">{ing.amount}</span>
          </li>
        ))}
      </ul>

      <div className="cocktail-meta">
        <div className="meta-line">
          <span className="method-chip">{METHOD_LABELS[cocktail.method]}</span>
          <span className="glass-name">{cocktail.glassLabel}</span>
        </div>
        <p className="hint">{cocktail.instructions ?? METHOD_STEPS[cocktail.method]}</p>
        {cocktail.garnish ? <p className="hint">Украшение: {cocktail.garnish}</p> : null}
      </div>
    </article>
  );
}
