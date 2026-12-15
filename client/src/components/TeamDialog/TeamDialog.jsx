import { useState, useEffect } from 'react';
import { getMembers, addMember, removeMember, cancelInvite } from '../../services/api';
import LoadingState from '../LoadingState/LoadingState';
import ErrorState from '../ErrorState/ErrorState';
import TeamMemberRow from '../TeamMemberRow/TeamMemberRow';
import './TeamDialog.css';

// Who can open this business's office. Owners add co-owners or members by email; people
// without an account get an invite and join when they sign up with that email.
function TeamDialog({ brand, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);
  const isOwner = brand.role === 'owner';

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getMembers(brand.id)
      .then((res) => { if (active) setData(res); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [brand.id, reloadKey]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const reload = () => setReloadKey((k) => k + 1);

  function invite(e) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    addMember(brand.id, email, role)
      .then(() => {
        setEmail('');
        reload();
      })
      .catch((err) => setFormError(err.message))
      .finally(() => setBusy(false));
  }

  const act = (promise) => promise.then(reload).catch((err) => setFormError(err.message));

  return (
    <div className="team-dialog" role="presentation" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="team-dialog__card" role="dialog" aria-modal="true" aria-labelledby="team-dialog-title">
        <header className="team-dialog__head">
          <h2 id="team-dialog-title" className="team-dialog__title">Team for {brand.name}</h2>
          <button type="button" className="team-dialog__close" onClick={onClose} aria-label="Close">Close</button>
        </header>
        <p className="team-dialog__lead">Only these people can open this office. Owners can add and remove people.</p>
        {loading && <LoadingState label="Loading the team" />}
        {error && <ErrorState message={error} />}
        {data && (
          <ul className="team-dialog__list">
            {data.members.map((m) => (
              <TeamMemberRow key={m.userId} name={m.name} detail={m.email} role={m.role} isYou={m.isYou}
                onRemove={isOwner && !m.isYou ? () => act(removeMember(brand.id, m.userId)) : null} />
            ))}
            {data.invites.map((i) => (
              <TeamMemberRow key={i.id} name={i.email} detail="Invited, joins on sign-up" role={i.role}
                onRemove={isOwner ? () => act(cancelInvite(brand.id, i.id)) : null} />
            ))}
          </ul>
        )}
        {isOwner ? (
          <form className="team-dialog__form" onSubmit={invite}>
            <label className="team-dialog__email">
              <span className="sr-only">Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@company.com" maxLength={254} required />
            </label>
            <label>
              <span className="sr-only">Role</span>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="member">Member</option>
                <option value="owner">Co-owner</option>
              </select>
            </label>
            <button type="submit" disabled={busy || !email}>{busy ? 'Adding' : 'Add'}</button>
          </form>
        ) : (
          <p className="team-dialog__note">Ask an owner to add people.</p>
        )}
        {formError && <p className="team-dialog__error" role="alert">{formError}</p>}
      </section>
    </div>
  );
}

export default TeamDialog;
