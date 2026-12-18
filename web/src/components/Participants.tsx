export function Participants({ session }: { session: { participants: Array<{ tgId: number; firstName: string; isCreator: boolean; voted: boolean }>; phase: string } }) {
  return (
    <ul className="participants">
      {session.participants.map((p) => (
        <li key={p.tgId} className={`participant ${p.voted && session.phase !== 'spinning' ? 'is-voted' : ''}`}>
          <span className="avatar" aria-hidden="true">
            {p.firstName.trim().charAt(0).toUpperCase() || '?'}
          </span>
          <span className="participant-name">
            {p.firstName}
            {p.isCreator ? ' 👑' : ''}
          </span>
          {session.phase !== 'spinning' ? (
            <span className="vote-mark" title={p.voted ? 'Проголосовал(а)' : 'Ещё не голосовал(а)'}>
              {p.voted ? '✓' : '…'}
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
