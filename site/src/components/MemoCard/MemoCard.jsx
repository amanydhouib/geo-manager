import './MemoCard.css';

// One typed index card: "Maestro on… <topic>", the text, one word circled in red pen.
function MemoCard({ card, depth, drag, onPointerDown }) {
  const at = card.mark ? card.text.indexOf(card.mark) : -1;
  const before = at >= 0 ? card.text.slice(0, at) : card.text;
  const after = at >= 0 ? card.text.slice(at + card.mark.length) : '';
  const tilt = ((card.id.charCodeAt(0) * 7) % 9) - 4;
  const top = depth === 0;
  const style = {
    '--depth': depth,
    '--tilt': `${tilt}deg`,
    '--dx': top && drag ? `${drag.x}px` : '0px',
    '--dy': top && drag ? `${drag.y}px` : '0px',
    zIndex: 10 - depth,
  };

  return (
    <article
      className={`memo-card memo-card--${card.color} ${top ? 'memo-card--top' : ''} ${top && drag ? 'memo-card--dragging' : ''}`}
      style={style}
      onPointerDown={top ? onPointerDown : undefined}
      aria-hidden={top ? undefined : 'true'}
    >
      <p className="memo-card__topic">Maestro on… {card.topic}</p>
      <p className="memo-card__text">
        {before}
        {at >= 0 && (
          <span className="memo-card__mark">
            {card.mark}
            <svg className="memo-card__scribble" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
              <path d="M8 22 C 20 4, 96 2, 112 16 C 120 30, 40 38, 14 30 C 4 26, 10 14, 30 10" />
            </svg>
          </span>
        )}
        {after}
      </p>
    </article>
  );
}

export default MemoCard;
