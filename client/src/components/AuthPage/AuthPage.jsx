import { useState } from 'react';
import { signIn, signUp } from '../../services/api';
import TextField from '../TextField/TextField';
import './AuthPage.css';

// Sign in or create an account. One card, one primary button, the switch underneath.
function AuthPage({ initialMode = 'signin', onAuthed }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const isSignUp = mode === 'signup';

  function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const call = isSignUp ? signUp(name, email, password) : signIn(email, password);
    call
      .then((session) => onAuthed(session))
      .catch((err) => {
        setError(err.message);
        setBusy(false);
      });
  }

  function switchMode() {
    setMode(isSignUp ? 'signin' : 'signup');
    setError(null);
  }

  return (
    <main className="auth-page">
      <p className="auth-page__wordmark">GEO Manager</p>
      <form className="auth-page__card" onSubmit={submit} noValidate>
        <h1 className="auth-page__title">{isSignUp ? 'Open your office' : 'Welcome back'}</h1>
        <p className="auth-page__lead">
          {isSignUp
            ? 'Create an account, add your business, and your manager starts reading what AI engines say about you.'
            : 'Sign in to your office.'}
        </p>
        {isSignUp && (
          <TextField id="auth-name" label="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
        )}
        <TextField id="auth-email" label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required />
        <div className="auth-page__password">
          <TextField
            id="auth-password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            maxLength={128}
            hint={isSignUp ? 'At least 10 characters. A short sentence works well.' : undefined}
            required
          />
          <button type="button" className="auth-page__show" onClick={() => setShowPassword(!showPassword)} aria-pressed={showPassword}>
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {error && <p className="auth-page__error" role="alert">{error}</p>}
        <button type="submit" className="auth-page__submit" disabled={busy}>
          {busy ? 'One moment' : isSignUp ? 'Create account' : 'Sign in'}
        </button>
        <p className="auth-page__switch">
          {isSignUp ? 'Already have an account?' : 'New to GEO Manager?'}{' '}
          <button type="button" onClick={switchMode}>{isSignUp ? 'Sign in' : 'Create an account'}</button>
        </p>
      </form>
    </main>
  );
}

export default AuthPage;
