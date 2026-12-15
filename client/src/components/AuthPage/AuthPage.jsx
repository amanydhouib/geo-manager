import { useState, useEffect } from 'react';
import LoginPage from '../LoginPage/LoginPage';
import SignUpPage from '../SignUpPage/SignUpPage';
import './AuthPage.css';

// The signed-out screen: the login page or the sign-up page on the dark office splash.
// The address follows the page (?mode=login / ?mode=signup) so either one can be linked.
function AuthPage({ initialMode = 'login', onAuthed }) {
  const [mode, setMode] = useState(initialMode);
  const [scroller, setScroller] = useState(null);

  // Switching between login and sign-up starts at the top.
  useEffect(() => {
    if (scroller) scroller.scrollTo(0, 0);
  }, [mode, scroller]);

  function setModeParam(next) {
    try {
      const url = new URL(window.location.href);
      if (next) url.searchParams.set('mode', next);
      else url.searchParams.delete('mode');
      window.history.replaceState(null, '', url);
    } catch {
      // the page still works; only the address stays as it was
    }
  }

  function go(next) {
    setMode(next);
    setModeParam(next);
  }

  function authed(session) {
    setModeParam(null);
    onAuthed(session);
  }

  return (
    <main className="auth-page" ref={setScroller}>
      <p className="auth-page__wordmark">GEO Manager</p>
      {mode === 'signup'
        ? <SignUpPage onAuthed={authed} onLogin={() => go('login')} />
        : <LoginPage onAuthed={authed} onSignUp={() => go('signup')} />}
    </main>
  );
}

export default AuthPage;
