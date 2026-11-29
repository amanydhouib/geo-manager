import { useState, useEffect } from 'react';
import './CopyField.css';

// A read-only value with a Copy button (DNS record fields).
function CopyField({ label, value, note }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);

  function copy() {
    navigator.clipboard?.writeText(value).then(() => setCopied(true)).catch(() => {});
  }

  return (
    <div className="copy-field">
      <span className="copy-field__label">{label}</span>
      <code className="copy-field__value">{value}</code>
      <button type="button" className="copy-field__copy" onClick={copy} aria-label={`Copy ${label}`}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      {note && <span className="copy-field__note">{note}</span>}
    </div>
  );
}

export default CopyField;
