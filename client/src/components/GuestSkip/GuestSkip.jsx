import { useState } from 'react';
import { startGuest, createSampleBrand, getSession } from '../../services/api';
import './GuestSkip.css';

// Demo only: open the SMU sample office as a guest, with no account. The guest is kept on this
// device until it logs out, and can keep its office later with an email and password (account menu).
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
        {busy ? 'Opening the sample office' : 'Skip for now'}
        <span>See the SMU sample office as a guest. Save it with an email later, or it is deleted when you log out.</span>
      </button>
      {error && <p className="guest-skip__error" role="alert">{error}</p>}
    </div>
  );
}

export default GuestSkip;
