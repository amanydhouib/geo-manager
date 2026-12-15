import './FolderCard.css';

// One room of the office as a case file floating over the desk. Hover or focus slides the file
// out: a Polaroid of the room and one typed fact from the SMU sample office. Opens that room.
function FolderCard({ item, href, number, open, sample }) {
  const markAt = item.mark ? item.fact.indexOf(item.mark) : -1;
  const fact = markAt < 0
    ? item.fact
    : (
      <>
        {item.fact.slice(0, markAt)}
        <mark>{item.mark}</mark>
        {item.fact.slice(markAt + item.mark.length)}
      </>
    );

  return (
    <a className={`folder-card folder-card--${item.color}${open ? ' folder-card--open' : ''}`} href={href}>
      <span className="folder-card__float">
        <span className="folder-card__back" aria-hidden="true" />
        <span className="folder-card__tab"><b>{item.label}</b></span>
        <span className="folder-card__file">
          <span className="folder-card__sheet" aria-hidden="true" />
          <span className="folder-card__polaroid" aria-hidden="true">
            <span className="folder-card__washi" />
            <img
              className={`folder-card__photo${item.cover ? ' folder-card__photo--cover' : ''}`}
              src={item.photo}
              alt=""
              loading="lazy"
            />
            <span className="folder-card__caption">{item.caption}</span>
          </span>
          <span className="folder-card__fact">
            <strong>{item.big}</strong> {fact}
          </span>
          <span className="folder-card__sample">{sample}</span>
        </span>
        <span className="folder-card__front">
          {number % 2 === 0 && <span className="folder-card__clip" aria-hidden="true" />}
          <span className="folder-card__question">{item.question}</span>
          <span className="folder-card__action">{item.action} <span aria-hidden="true">→</span></span>
          <span className="folder-card__number" aria-hidden="true">No. {number}</span>
        </span>
      </span>
      <span className="folder-card__ground" aria-hidden="true" />
    </a>
  );
}

export default FolderCard;
