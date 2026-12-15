import './BoothDialer.css';

// The question box in the phone booth, with tracked prompts as one-tap suggestions.
function BoothDialer({ value, suggestions, engines, engineId, isBusy, onChange, onEngineChange, onCall, onHangUp }) {
  const engine = engines.find((e) => e.id === engineId);

  function handleSubmit(e) {
    e.preventDefault();
    if (!isBusy && value.trim().length >= 3) onCall(value.trim());
  }

  return (
    <form className="booth-dialer" onSubmit={handleSubmit}>
      {engines.length > 0 && (
        <fieldset className="booth-dialer__engines" disabled={isBusy}>
          <legend className="booth-dialer__label">Engine</legend>
          <div className="booth-dialer__segmented">
            {engines.map((e) => (
              <label key={e.id} className={`booth-dialer__engine ${e.id === engineId ? 'booth-dialer__engine--on' : ''}`}>
                <input
                  type="radio"
                  name="booth-engine"
                  value={e.id}
                  checked={e.id === engineId}
                  disabled={!e.available}
                  onChange={() => onEngineChange(e.id)}
                />
                {e.name}
                {!e.available && <span className="booth-dialer__off">off</span>}
              </label>
            ))}
          </div>
          {engine && <p className="booth-dialer__note">{engine.note} <span className="num">({engine.model})</span></p>}
        </fieldset>
      )}
      <label className="booth-dialer__label" htmlFor="booth-question">
        Ask what a customer would ask
      </label>
      <div className="booth-dialer__row">
        <input
          id="booth-question"
          className="booth-dialer__input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Best business school in Tunisia"
          maxLength={300}
          disabled={isBusy}
          autoComplete="off"
        />
        {isBusy ? (
          <button type="button" className="pill-button pill-button--secondary" onClick={onHangUp}>
            Hang up
          </button>
        ) : (
          <button type="submit" className="pill-button" disabled={value.trim().length < 3 || !engine?.available}>
            Call
          </button>
        )}
      </div>
      <ul className="booth-dialer__suggestions" aria-label="Tracked prompts">
        {suggestions.map((s) => (
          <li key={s.id}>
            <button type="button" className="booth-dialer__chip" disabled={isBusy} onClick={() => onChange(s.text)}>
              {s.text}
            </button>
          </li>
        ))}
      </ul>
    </form>
  );
}

export default BoothDialer;
