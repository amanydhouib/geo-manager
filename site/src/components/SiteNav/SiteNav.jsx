import { useState } from 'react';
import './SiteNav.css';

// Fixed nav: the wordmark (home), the pages, and the main action. A full-screen menu on phones.
function SiteNav({ site, page, onNavigate }) {
  const [open, setOpen] = useState(false);

  function go(next) {
    setOpen(false);
    onNavigate(next);
  }

  return (
    <header className={`site-nav ${open ? 'site-nav--open' : ''}`}>
      <div className="site-nav__inner wrap">
        <button type="button" className="site-nav__mark" onClick={() => go('home')} aria-label={`${site.name}, home`}>
          <span className="site-nav__eyes" aria-hidden="true"><span /><span /></span>
          geo manager
        </button>
        <button type="button" className="site-nav__toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-nav-menu">
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="site-nav-menu" className="site-nav__menu" aria-label="Main">
          <button type="button" className="site-nav__link" onClick={() => go('home')} aria-current={page === 'home' ? 'page' : undefined}>Home</button>
          <button type="button" className="site-nav__link" onClick={() => go('about')} aria-current={page === 'about' ? 'page' : undefined}>The GEO Gazette</button>
          <a className="site-nav__link" href={site.appUrl}>{site.secondaryAction}</a>
          <a className="btn site-nav__cta" href="#contact" onClick={() => go('home')}>{site.primaryAction}</a>
        </nav>
      </div>
    </header>
  );
}

export default SiteNav;
