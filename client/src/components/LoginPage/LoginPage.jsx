import { useState } from 'react';
import { signIn } from '../../services/api';
import AuthForm from '../AuthForm/AuthForm';
import TextField from '../TextField/TextField';
import PasswordField from '../PasswordField/PasswordField';
import RememberMe from '../RememberMe/RememberMe';
import GuestSkip from '../GuestSkip/GuestSkip';
import './LoginPage.css';

// Log in to an existing account. "Remember me" keeps the session after the browser closes.
function LoginPage({ onAuthed, onSignUp }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function submit() {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(null);
    signIn(email, password, remember)
      .then((session) => onAuthed(session))
      .catch((err) => {
        setError(err.message);
        setBusy(false);
      });
  }

  return (
    <div className="login-page">
      <AuthForm
        cast
        title="Welcome back"
        lead="Log in to your office."
        error={error}
        busy={busy}
        submitLabel="Log in"
        onSubmit={submit}
        switchText="New to GEO Manager?"
        switchLabel="Create an account"
        onSwitch={onSignUp}
      >
        <TextField id="login-email" label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required />
        <PasswordField id="login-password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        <RememberMe id="login-remember" checked={remember} onChange={setRemember} />
      </AuthForm>
      <GuestSkip onAuthed={onAuthed} />
    </div>
  );
}

export default LoginPage;
