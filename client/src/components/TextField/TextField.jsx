import './TextField.css';

// A labelled input (or textarea) with an optional hint. Used by every account form.
function TextField({ id, label, hint, multiline = false, ...input }) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className="text-field">
      <label className="text-field__label" htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea id={id} className="text-field__input text-field__input--multi" aria-describedby={hintId} {...input} />
      ) : (
        <input id={id} className="text-field__input" aria-describedby={hintId} {...input} />
      )}
      {hint && <p id={hintId} className="text-field__hint">{hint}</p>}
    </div>
  );
}

export default TextField;
