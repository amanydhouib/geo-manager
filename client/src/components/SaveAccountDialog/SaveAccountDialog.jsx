import { useState, useEffect } from 'react';
import { claimGuest } from '../../services/api';
import AuthForm from '../AuthForm/AuthForm';
import TextField from '../TextField/TextField';
import PasswordField from '../PasswordField/PasswordField';
import './SaveAccountDialog.css';

// A guest keeps its offices: add a name, email and password, and the guest becomes a real account.
function SaveAccountDialog({ onSaved, onClose }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  function submit() {
    if (!name.trim()) return setError('Enter your name.');
    if (password.length < 10) return setError('Use a password of at least 10 characters.');
    setBusy(true);
    setError(null);
    claimGuest(name, email, password)
      .then((session) => onSaved(session))
      .catch((err) => {
        setError(err.message);
        setBusy(false);
      });
  }

  return (
    <div className="save-account-dialog" role="presentation" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="save-account-dialog__card" role="dialog" aria-modal="true" aria-label="Keep your office">
        <button type="button" className="save-account-dialog__close" onClick={onClose}>Close</button>
        <AuthForm
          title="Keep your office"
          lead="You are a guest. Add an email and password and everything you set up stays yours."
          error={error}
          busy={busy}
          submitLabel="Save my account"
          onSubmit={submit}
        >
          <TextField id="save-name" label="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
          <TextField id="save-email" label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required />
          <PasswordField
            id="save-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            hint="At least 10 characters. A short sentence works well."
            required
          />
        </AuthForm>
      </div>
    </div>
  );
}

export default SaveAccountDialog;
