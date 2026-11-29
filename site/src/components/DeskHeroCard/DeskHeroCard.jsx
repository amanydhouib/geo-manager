import './DeskHeroCard.css';

// The words on the first screen, set beside the desk once the lamp is on.
function DeskHeroCard({ hero, site }) {
  return (
    <div className="desk-hero">
      <p className="desk-hero__eyebrow">{hero.eyebrow}</p>
      <h1 className="desk-hero__title">
        <span className="desk-hero__big">{hero.titleBig}</span>
        <span className="desk-hero__small">{hero.titleSmall}</span>
      </h1>
      <p className="desk-hero__sub">{hero.sub}</p>
      <div className="desk-hero__actions">
        <a className="btn desk-hero__primary" href={site.signUpUrl}>{site.primaryAction}</a>
        <a className="desk-hero__link" href={site.appUrl}>{site.secondaryAction}</a>
      </div>
    </div>
  );
}

export default DeskHeroCard;
