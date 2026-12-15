import { useState, useEffect } from 'react';
import LoginPage from '../LoginPage/LoginPage';
import SignUpPage from '../SignUpPage/SignUpPage';
import './AuthPage.css';

// The signed-out screen: the login page or the sign-up page, in the public website's look
// (data-skin="home" re-points the tokens; see tokens.css).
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
    <main className="auth-page" data-skin="home" ref={setScroller}>
      <p className="auth-page__wordmark">
        <span className="auth-page__eyes" aria-hidden="true"><span /><span /></span>
        geo manager
      </p>
      {mode === 'signup'
        ? <SignUpPage onAuthed={authed} onLogin={() => go('login')} />
        : <LoginPage onAuthed={authed} onSignUp={() => go('signup')} />}
    </main>
  );
}

export default AuthPage;
