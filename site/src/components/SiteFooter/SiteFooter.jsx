import LocalTime from '../LocalTime/LocalTime';
import FooterCast from '../FooterCast/FooterCast';
import './SiteFooter.css';

// Chocolate footer: contact, the city's time, pages, and the cast peeking over a giant wordmark.
function SiteFooter({ site, onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner wrap">
        <div className="site-footer__contact">
          <p className="site-footer__lead">Our office is in {site.district}, {site.city}.</p>
          <a className="site-footer__link" href={`mailto:${site.email}`}>{site.email}</a>
          <LocalTime timeZone={site.timeZone} city={site.city} />
        </div>
        <nav className="site-footer__nav" aria-label="Footer">
          <button type="button" className="site-footer__link" onClick={() => onNavigate('home')}>Home</button>
          <button type="button" className="site-footer__link" onClick={() => onNavigate('about')}>The GEO Gazette</button>
          <a className="site-footer__link" href={site.appUrl}>{site.secondaryAction}</a>
        </nav>
      </div>
      <p className="site-footer__wordmark" aria-hidden="true">geo manager</p>
      <FooterCast />
    </footer>
  );
}

export default SiteFooter;
