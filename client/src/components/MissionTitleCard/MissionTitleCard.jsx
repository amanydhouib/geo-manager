import './MissionTitleCard.css';

// The big title that flashes up when you arrive somewhere, like a scene card.
function MissionTitleCard({ eyebrow, title }) {
  return (
    <div className="mission-title-card" aria-hidden="true">
      <p className="mission-title-card__eyebrow">{eyebrow}</p>
      <p className="mission-title-card__title">{title}</p>
    </div>
  );
}

export default MissionTitleCard;
