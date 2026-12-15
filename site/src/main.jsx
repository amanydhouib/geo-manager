// ============================================================================
// WEBSITE ENTRY POINT: the public marketing site on http://localhost:5174
// ============================================================================
// Map of site/src:
//   App.jsx            nav, footer, newsletter pigeon; Home or About by the URL hash
//   pages/             HomePage (the Manager's Desk) and AboutPage (The GEO Gazette)
//   components/        one folder per component (Name.jsx + Name.css)
//   lib/desk*.js       the three.js desk, book and scroll story; lib/cast.js the toy cast
//   services/api.js    every call to the API (the words come from the server)
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import App from './App.jsx';

// Always open at the top: the browser must not jump to an old scroll position (often the footer)
// before the page has its full height.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
