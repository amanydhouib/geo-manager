import { useState, useEffect } from 'react';
import './AccountMenu.css';

// Top-bar menu: who you are, which business's office you are in, and the account actions.
function AccountMenu({ account }) {
  const { user, brands, activeBrand, onSwitch, onAddBrand, onTeam, onVerify, onSaveAccount, onSignOut } = account;
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState(null);

  useEffect(() => {
    if (!open || !host) return undefined;
    function onDown(e) {
      if (!host.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, host]);

  const act = (fn) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div className="account-menu" ref={setHost}>
      <button type="button" className="account-menu__button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu">
        <span className="account-menu__avatar" aria-hidden="true">{user.initials}</span>
        <span className="account-menu__label">
          {activeBrand.shortName}
          {activeBrand.sample
            ? <span className="account-menu__unverified">Sample data</span>
            : !activeBrand.verified && <span className="account-menu__unverified">Unverified</span>}
        </span>
      </button>
      {open && (
        <div className="account-menu__panel" role="menu">
          <div className="account-menu__who">
            <p className="account-menu__name">{user.name}</p>
            <p className="account-menu__email">{user.guest ? 'Guest: not saved yet' : user.email}</p>
          </div>
          {user.guest && (
            <button type="button" role="menuitem" className="account-menu__item account-menu__item--strong" onClick={act(onSaveAccount)}>
              Keep this office: add an email
            </button>
          )}
          <p className="account-menu__heading">Your businesses</p>
          <ul className="account-menu__brands">
            {brands.map((b) => (
              <li key={b.id}>
                <button type="button" role="menuitemradio" aria-checked={b.id === activeBrand.id} className="account-menu__brand" onClick={act(() => onSwitch(b.id))}>
                  <span className="account-menu__brand-name">{b.name}</span>
                  <span className="account-menu__brand-meta">{b.domain} · {b.role}{b.sample ? ' · sample data' : b.verified ? '' : ' · unverified'}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" role="menuitem" className="account-menu__item" onClick={act(onAddBrand)}>Add a business</button>
          <button type="button" role="menuitem" className="account-menu__item" onClick={act(onTeam)}>Team for {activeBrand.shortName}</button>
          {!activeBrand.verified && !activeBrand.sample && (
            <button type="button" role="menuitem" className="account-menu__item" onClick={act(onVerify)}>Verify {activeBrand.domain}</button>
          )}
          <button type="button" role="menuitem" className="account-menu__item account-menu__item--quiet" onClick={act(onSignOut)}>
            {user.guest ? 'Log out and delete this guest office' : 'Log out'}
          </button>
        </div>
      )}
    </div>
  );
}

export default AccountMenu;
