import PaperSticker from '../PaperSticker/PaperSticker';
import './FolderCard.css';

// A coloured folder with a cut-out object and an agent peeking out. Opens that room of the office.
function FolderCard({ item, href }) {
  return (
    <a className={`folder-card folder-card--${item.color}`} href={href}>
      <span className="folder-card__folder" aria-hidden="true">
        <span className="folder-card__back" />
        <span className="folder-card__stuff">
          <img className="folder-card__object" src={`/stickers/${item.sticker}.png`} alt="" loading="lazy" />
          {item.agent && <PaperSticker agent={item.agent} className="folder-card__agent" />}
        </span>
        <span className="folder-card__front" />
      </span>
      <span className="folder-card__label">{item.label}</span>
      <span className="folder-card__note">{item.note}</span>
    </a>
  );
}

export default FolderCard;
