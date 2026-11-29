import { useState } from 'react';
import { addPrompt } from '../../services/api';
import './PromptAdder.css';

// Add a question customers ask, to track it across engines.
function PromptAdder({ brandId, onAdded }) {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('en');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function submit(e) {
    e.preventDefault();
    if (text.trim().length < 3) return;
    setBusy(true);
    setError(null);
    addPrompt(brandId, text.trim(), language)
      .then((p) => {
        onAdded(p);
        setText('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setBusy(false));
  }

  return (
    <form className="prompt-adder" onSubmit={submit}>
      <label className="prompt-adder__field">
        <span className="sr-only">New prompt</span>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Add a question a customer would ask" />
      </label>
      <label className="prompt-adder__lang">
        <span className="sr-only">Language</span>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="en">EN</option>
          <option value="fr">FR</option>
          <option value="ar">AR</option>
        </select>
      </label>
      <button type="submit" className="prompt-adder__add" disabled={busy || text.trim().length < 3}>
        {busy ? 'Adding' : 'Add'}
      </button>
      {error && <p className="prompt-adder__error" role="alert">{error}</p>}
    </form>
  );
}

export default PromptAdder;
