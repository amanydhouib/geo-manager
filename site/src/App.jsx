// The website's frame: loads the site settings from the API, then shows the nav, the page
// (Home or About), the footer and the newsletter pigeon.
import { useState, useEffect } from 'react';
import { getSite } from './services/api';
import SiteNav from './components/SiteNav/SiteNav';
import SiteFooter from './components/SiteFooter/SiteFooter';
import NewsletterPigeon from './components/NewsletterPigeon/NewsletterPigeon';
import LoadingState from './components/LoadingState/LoadingState';
import ErrorState from './components/ErrorState/ErrorState';
import HomePage from './pages/HomePage/HomePage';
import AboutPage from './pages/AboutPage/AboutPage';
import './App.css';

const PAGES = ['home', 'about'];
// "#about" -> the Gazette, anything else -> the home page.
const pageFromHash = () => (window.location.hash === '#about' ? 'about' : 'home');

// Page switching is a useState (no router); the hash keeps the back button and links working.
function App() {
  const [site, setSite] = useState(null);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(pageFromHash);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getSite()
      .then((res) => { if (active) setSite(res); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    // Each page opens at its top; the browser shouldn't restore an old scroll position.
    window.history.scrollRestoration = 'manual';
    function onHash() {
      if (window.location.hash === '#about' || window.location.hash === '' || window.location.hash === '#home') setPage(pageFromHash());
    }
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  function navigate(next) {
    if (!PAGES.includes(next)) return;
    setPage(next);
    if (next === 'about') window.location.hash = 'about';
    else window.history.pushState(null, '', window.location.pathname);
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      {error && <ErrorState message={error} />}
      {!error && !site && <LoadingState label="Starting up" variant={page === 'home' ? 'night' : undefined} />}
      {site && (
        <>
          <SiteNav site={site} page={page} onNavigate={navigate} />
          <main id="main">
            {page === 'about' ? <AboutPage /> : <HomePage site={site} />}
          </main>
          <SiteFooter site={site} onNavigate={navigate} />
          <NewsletterPigeon copy={site.newsletter} />
        </>
      )}
    </>
  );
}

export default App;
