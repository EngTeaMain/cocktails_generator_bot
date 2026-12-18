export function HomeView({ busy, onCreate }: { busy: boolean; onCreate: () => void }) {
  return (
    <div className="screen home">
      <div className="hero">
        <div className="hero-emoji" aria-hidden="true">
          🍸
        </div>
        <h1>Коктейльная рулетка</h1>
        <p className="tagline">Крути рулетку с друзьями, выбирай лучший коктейль вечера и забирай рецепты.</p>
      </div>

      <div className="card steps">
        <div className="step">
          <span className="step-num">1</span>
          <span>Создай сессию и позови друзей по ссылке</span>
        </div>
        <div className="step">
          <span className="step-num">2</span>
          <span>Крутите рулетку: классика, новинки от генератора или микс 50/50</span>
        </div>
        <div className="step">
          <span className="step-num">3</span>
          <span>Все выпавшие коктейли падают в общий пул</span>
        </div>
        <div className="step">
          <span className="step-num">4</span>
          <span>Голосуйте за понравившиеся (до 3) и смотрите итоги с рецептами</span>
        </div>
      </div>

      <button className="btn primary big" onClick={onCreate} disabled={busy}>
        {busy ? 'Создаём…' : 'Создать сессию'}
      </button>

      <p className="hint center">
        Приложение для компании: участники подключаются по ссылке-приглашению, сессия живёт 12 часов.
      </p>
      <p className="disclaimer">18+ Алкоголь только для совершеннолетних. Пейте ответственно.</p>
    </div>
  );
}
