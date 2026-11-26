import { useState, useEffect } from 'react';
import { getSession } from './services/api';
import { DEFAULT_PALETTE, PALETTES } from './lib/officePalettes';

// v2: Night shift became the default (Nov 2026); older saved choices start fresh once.
const PALETTE_KEY = 'palette-v2';
import Office from './components/Office/Office';
import MobileOffice from './components/MobileOffice/MobileOffice';
import LoadingState from './components/LoadingState/LoadingState';
import ErrorState from './components/ErrorState/ErrorState';
import './App.css';

const PHONE_QUERY = '(max-width: 767px)';

function readPalette() {
  try {
    const saved = localStorage.getItem(PALETTE_KEY);
    return PALETTES[saved] ? saved : DEFAULT_PALETTE;
  } catch {
    return DEFAULT_PALETTE;
  }
}

function readTheme() {
  try {
    return localStorage.getItem('theme') || 'light';
  } catch {
    return 'light';
  }
}

// Loads the session, keeps the theme, and picks the 3D office or the phone version.
function App() {
  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState(readTheme);
  const [palette, setPalette] = useState(readPalette);
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(PHONE_QUERY).matches);

  useEffect(() => {
    let active = true;
    getSession()
      .then((res) => { if (active) setSession(res); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.palette = palette;
    try {
      localStorage.setItem('theme', theme);
      localStorage.setItem(PALETTE_KEY, palette);
    } catch {
      // storage unavailable: the theme still applies for this visit
    }
  }, [theme, palette]);

  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const onChange = () => setIsPhone(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  if (error) return <div className="app__center"><ErrorState message={error} /></div>;
  if (!session) return <div className="app__center"><LoadingState label="Starting up" /></div>;

  const props = {
    app: session.app,
    brand: session.brand,
    theme,
    palette,
    onPaletteChange: setPalette,
    onToggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
  };

  return isPhone ? <MobileOffice {...props} /> : <Office {...props} />;
}

export default App;
