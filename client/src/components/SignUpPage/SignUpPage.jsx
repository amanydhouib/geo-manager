import { useState } from 'react';
import { signUp } from '../../services/api';
import AuthForm from '../AuthForm/AuthForm';
import TextField from '../TextField/TextField';
import PasswordField from '../PasswordField/PasswordField';
import RememberMe from '../RememberMe/RememberMe';
import GuestSkip from '../GuestSkip/GuestSkip';
import './SignUpPage.css';

// Create an account. The next screen asks for the business.
function SignUpPage({ onAuthed, onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function submit() {
    if (!name.trim()) return setError('Enter your name.');
    if (password.length < 10) return setError('Use a password of at least 10 characters.');
    setBusy(true);
    setError(null);
    signUp(name, email, password, remember)
      .then((session) => onAuthed(session))
      .catch((err) => {
        setError(err.message);
        setBusy(false);
      });
  }

  return (
    <div className="sign-up-page">
      <AuthForm
        cast
        title="Open your office"
        lead="Create an account, add your business, and your manager starts reading what AI engines say about you."
        error={error}
        busy={busy}
        submitLabel="Create account"
        onSubmit={submit}
        switchText="Already have an account?"
        switchLabel="Log in"
        onSwitch={onLogin}
      >
        <TextField id="signup-name" label="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
        <TextField id="signup-email" label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required />
        <PasswordField
          id="signup-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          hint="At least 10 characters. A short sentence works well."
          required
        />
        <RememberMe id="signup-remember" checked={remember} onChange={setRemember} />
      </AuthForm>
      <GuestSkip onAuthed={onAuthed} />
    </div>
  );
}

export default SignUpPage;
