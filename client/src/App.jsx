// The app's top component: decides which screen to show from the session.
//   signed out          -> AuthPage (login or sign up, or "Sign in as SMU (demo)")
//   no business yet     -> CreateBrandPage, then VerifyBrandPage (DNS proof, or skip)
//   otherwise           -> the 3D Office (MobileOffice under 768px) of the chosen business
// State is plain useState passed down as props (AGENTS.md §3: no router, no context).
import { useState, useEffect } from 'react';
import { getSession, signOut } from './services/api';
import { DEFAULT_PALETTE, PALETTES } from './lib/officePalettes';
import Office from './components/Office/Office';
import MobileOffice from './components/MobileOffice/MobileOffice';
import AuthPage from './components/AuthPage/AuthPage';
import CreateBrandPage from './components/CreateBrandPage/CreateBrandPage';
import VerifyBrandPage from './components/VerifyBrandPage/VerifyBrandPage';
import TeamDialog from './components/TeamDialog/TeamDialog';
import SaveAccountDialog from './components/SaveAccountDialog/SaveAccountDialog';
import LoadingState from './components/LoadingState/LoadingState';
import ErrorState from './components/ErrorState/ErrorState';
import './App.css';

// v2: Night shift became the default (Nov 2026); older saved choices start fresh once.
const PALETTE_KEY = 'palette-v2';
const BRAND_KEY = 'active-brand';
const PHONE_QUERY = '(max-width: 767px)';

// Reads a saved choice from localStorage; falls back when missing, invalid or storage is blocked.
function read(key, fallback, valid = () => true) {
  try {
    const v = localStorage.getItem(key);
    return v && valid(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

// Session first: signed out -> login / sign up (a remembered session skips this); no business yet -> create one, then prove you
// own it (or skip); otherwise the office of the chosen business. Each business mounts its own office.
function App() {
  const [session, setSession] = useState(undefined);
  const [error, setError] = useState(null);
  const [screen, setScreen] = useState('office'); // office | create | verify
  const [verifyId, setVerifyId] = useState(null);
  const [teamOpen, setTeamOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [activeId, setActiveId] = useState(() => read(BRAND_KEY, null));
  const [theme, setTheme] = useState(() => read('theme', 'light'));
  const [palette, setPalette] = useState(() => read(PALETTE_KEY, DEFAULT_PALETTE, (v) => Boolean(PALETTES[v])));
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(PHONE_QUERY).matches);

  function refresh() {
    return getSession().then(setSession).catch((err) => setError(err.message));
  }

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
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
      if (activeId) localStorage.setItem(BRAND_KEY, activeId);
    } catch {
      // storage unavailable: the choices still apply for this visit
    }
  }, [theme, palette, activeId]);

  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const onChange = () => setIsPhone(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  if (error) return <div className="app__center"><ErrorState message={error} /></div>;
  if (session === undefined) return <div className="app__center"><LoadingState label="Starting up" /></div>;

  if (!session) {
    const mode = new URLSearchParams(window.location.search).get('mode') === 'signup' ? 'signup' : 'login';
    return <AuthPage initialMode={mode} onAuthed={setSession} />;
  }

  const hasBrands = session.brands.length > 0;
  if (!hasBrands || screen === 'create') {
    return (
      <CreateBrandPage
        isFirst={!hasBrands}
        onCancel={hasBrands ? () => setScreen('office') : null}
        onCreated={(brand) => {
          setActiveId(brand.id);
          // A sample office has nothing to verify: straight in.
          setVerifyId(brand.sample ? null : brand.id);
          setScreen(brand.sample ? 'office' : 'verify');
          refresh();
        }}
      />
    );
  }

  const current = session.brands.find((b) => b.id === activeId) || session.brands[0];
  // With REQUIRE_VERIFICATION on, an unverified business stays on the security step (no skip).
  const mustVerify = session.requireVerification && !current.verified;
  if ((screen === 'verify' && verifyId) || mustVerify) {
    return (
      <VerifyBrandPage
        key={mustVerify ? current.id : verifyId}
        brandId={mustVerify ? current.id : verifyId}
        isFirst={session.brands.length === 1}
        allowSkip={!session.requireVerification}
        onDone={() => { setScreen('office'); refresh(); }}
      />
    );
  }

  const brand = { ...current, website: `https://${current.domain}` };
  const account = {
    user: session.user,
    brands: session.brands,
    activeBrand: brand,
    onSwitch: setActiveId,
    onAddBrand: () => setScreen('create'),
    onTeam: () => setTeamOpen(true),
    onVerify: () => { setVerifyId(brand.id); setScreen('verify'); },
    onSaveAccount: () => setSaveOpen(true),
    onSignOut: () => signOut().finally(() => setSession(null)),
  };
  const props = {
    app: session.app,
    brand,
    account,
    theme,
    palette,
    onPaletteChange: setPalette,
    onToggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
  };

  return (
    <>
      {isPhone ? <MobileOffice key={brand.id} {...props} /> : <Office key={brand.id} {...props} />}
      {teamOpen && <TeamDialog brand={brand} onClose={() => setTeamOpen(false)} />}
      {saveOpen && <SaveAccountDialog onClose={() => setSaveOpen(false)} onSaved={(s) => { setSession(s); setSaveOpen(false); }} />}
    </>
  );
}

export default App;
