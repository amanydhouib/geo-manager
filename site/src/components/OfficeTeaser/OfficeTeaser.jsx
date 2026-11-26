import './OfficeTeaser.css';

// The app itself: two real screenshots of the 3D office and a way in.
function OfficeTeaser({ office, site }) {
  return (
    <section className="office-teaser" aria-labelledby="office-title">
      <div className="office-teaser__inner wrap">
        <div className="office-teaser__copy">
          <h2 id="office-title" className="office-teaser__title">{office.heading}</h2>
          <p className="office-teaser__text">{office.text}</p>
          <a className="btn" href={site.appUrl}>{site.secondaryAction}</a>
        </div>
        <a className="office-teaser__shots" href={site.appUrl} aria-label={`${site.secondaryAction}: open the 3D office`}>
          <span className="office-teaser__shot office-teaser__shot--main">
            <img src="/office-night.jpg" alt="The GEO Manager office at night, with the briefing table, whiteboard, TV and phone booth" width="800" height="500" />
          </span>
          <span className="office-teaser__shot office-teaser__shot--side">
            <img src="/office-booth-night.jpg" alt="The phone booth panel, where you ask an AI engine a question live" width="800" height="500" />
          </span>
        </a>
      </div>
    </section>
  );
}

export default OfficeTeaser;
