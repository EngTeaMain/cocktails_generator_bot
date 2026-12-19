import { DecoEmblem, Icon, Ornament } from './ArtDeco.js';

const STEPS = [
  'Создай сессию и позови друзей по ссылке',
  'Крутите рулетку: классика, новинки от генератора или микс 50/50',
  'Всё выпавшее падает в общий пул',
  'Голосуйте за понравившиеся (до 3) и смотрите итоги с рецептами',
];

const ROMAN = ['I', 'II', 'III', 'IV'];

export function HomeView({ busy, onCreate }: { busy: boolean; onCreate: () => void }) {
  return (
    <div className="screen home">
      <div className="hero">
        <DecoEmblem className="hero-emblem" />
        <div className="hero-eyebrow">Коктейльный салон</div>
        <h1>Коктейльная рулетка</h1>
        <Ornament />
        <p className="tagline">Крути рулетку с друзьями, выбирай лучший коктейль вечера и забирай рецепты.</p>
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
