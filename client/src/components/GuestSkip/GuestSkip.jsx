import { useState } from 'react';
import { startGuest, createSampleBrand, getSession } from '../../services/api';
import './GuestSkip.css';

// Demo only: one click signs in as a guest and opens the SMU sample office. The guest lasts for
// this browser session, and can keep its office later with an email and password (account menu).
function GuestSkip({ onAuthed }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function skip() {
    setBusy(true);
    setError(null);
    startGuest()
      .then(() => createSampleBrand())
      .then(() => getSession())
      .then((session) => onAuthed(session))
      .catch((err) => {
        setError(err.message);
        setBusy(false);
      });
  }

  return (
    <div className="guest-skip">
      <button type="button" className="guest-skip__button" onClick={skip} disabled={busy}>
        {busy ? 'Opening the SMU office' : 'Sign in as SMU (demo)'}
        <span>No account needed. Opens South Mediterranean University’s office with eight weeks of sample data.</span>
      </button>
      {error && <p className="guest-skip__error" role="alert">{error}</p>}
    </div>
  );
}

export default GuestSkip;
