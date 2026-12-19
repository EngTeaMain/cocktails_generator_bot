import type { VisualSpec } from '../../../src/core/types.js';
import { CocktailArt } from './CocktailArt.js';
import { DecoEmblem, Icon, Ornament } from './ArtDeco.js';

const STEPS = [
  'Создай сессию и позови друзей по ссылке',
  'Крутите рулетку: классика, новинки от генератора или микс 50/50',
  'Всё выпавшее падает в общий пул',
  'Голосуйте за понравившиеся (до 3) и смотрите итоги с рецептами',
];

const ROMAN = ['I', 'II', 'III', 'IV'];

const SHELF: VisualSpec[] = [
  {
    glass: 'coupe',
    layers: [
      { color: '#d97b2e', ratio: 0.35 },
      { color: '#f0c46a', ratio: 0.65 },
    ],
    ice: 'none',
    garnish: ['orange'],
    bubbles: true,
    cream: false,
  },
  {
    glass: 'hurricane',
    layers: [
      { color: '#c2183a', ratio: 0.22 },
      { color: '#f47c42', ratio: 0.38 },
      { color: '#f2d9b0', ratio: 0.4 },
    ],
    ice: 'cubes',
    garnish: ['orange'],
    bubbles: false,
    cream: false,
  },
  {
    glass: 'rocks',
    layers: [
      { color: '#7a2a18', ratio: 0.35 },
      { color: '#d98a3a', ratio: 0.65 },
    ],
    ice: 'cubes',
    garnish: ['cherry', 'orange'],
    bubbles: false,
    cream: false,
  },
];

export function HomeView({ busy, onCreate }: { busy: boolean; onCreate: () => void }) {
  return (
    <div className="screen home">
      <div className="hero">
        <DecoEmblem className="hero-emblem" />
        <div className="hero-eyebrow">Коктейльный салон</div>
        <h1>Коктейльная рулетка</h1>
        <Ornament />
        <p className="tagline">Крути рулетку с друзьями, выбирай лучший коктейль вечера и забирай рецепты.</p>
        <div className="home-shelf" aria-hidden="true">
          {SHELF.map((spec, i) => (
            <div className="shelf-item" key={i}>
              <CocktailArt spec={spec} className="shelf-art" />
            </div>
          ))}
        </div>
      </div>

      <div className="card steps">
        <div className="card-label">Как это устроено</div>
        {STEPS.map((step, i) => (
          <div className="step" key={step}>
            <span className="step-num">{ROMAN[i]}</span>
            <span>{step}</span>
          </div>
        ))}
      </div>

      <button className="btn primary big" onClick={onCreate} disabled={busy}>
        <Icon name="plus" />
        {busy ? 'Создаём…' : 'Создать сессию'}
      </button>

      <p className="hint center">
        Приложение для компании: участники подключаются по ссылке-приглашению, сессия живёт 12 часов.
      </p>
      <p className="disclaimer">18+ Алкоголь только для совершеннолетних. Пейте ответственно.</p>
    </div>
  );
}
