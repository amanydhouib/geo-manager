import { useState } from 'react';
import { addCompetitor, removeCompetitor } from '../../services/api';
import './CompetitorManager.css';

// The businesses compared against yours in every answer: add or remove them.
function CompetitorManager({ brandId, competitors, onChange }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function add(e) {
    e.preventDefault();
    if (name.trim().length < 2) return;
    setBusy(true);
    setError(null);
    addCompetitor(brandId, name.trim())
      .then((c) => {
        onChange([...competitors, c]);
        setName('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setBusy(false));
  }

  function remove(id) {
    setError(null);
    removeCompetitor(brandId, id)
      .then(() => onChange(competitors.filter((c) => c.id !== id)))
      .catch((err) => setError(err.message));
  }

  return (
    <div className="competitor-manager">
      {competitors.length === 0 && <p className="competitor-manager__empty">No competitors yet. Name the three businesses customers compare you with.</p>}
      <ul className="competitor-manager__list">
        {competitors.map((c) => (
          <li key={c.id} className="competitor-manager__item">
            <span>{c.name}</span>
            <button type="button" className="competitor-manager__remove" onClick={() => remove(c.id)} aria-label={`Stop tracking ${c.name}`}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <form className="competitor-manager__form" onSubmit={add}>
        <label className="competitor-manager__field">
          <span className="sr-only">Competitor name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="Add a competitor" />
        </label>
        <button type="submit" className="competitor-manager__add" disabled={busy || name.trim().length < 2}>
          {busy ? 'Adding' : 'Add'}
        </button>
      </form>
      {error && <p className="competitor-manager__error" role="alert">{error}</p>}
    </div>
  );
}

export default CompetitorManager;
