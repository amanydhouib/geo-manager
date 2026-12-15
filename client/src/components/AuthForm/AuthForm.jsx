import AuthCast from '../AuthCast/AuthCast';
import './AuthForm.css';

// The card both account pages share: title, lead, fields, error, one primary button, the switch.
// With `cast`, the five agents sit on its top edge (login and sign-up pages).
function AuthForm({ cast = false, title, lead, error, busy, submitLabel, onSubmit, switchText, switchLabel, onSwitch, children }) {
  function submit(e) {
    e.preventDefault();
    if (!busy) onSubmit();
  }

  return (
    <form className={`auth-form ${cast ? 'auth-form--cast' : ''}`} onSubmit={submit} noValidate>
      {cast && <AuthCast />}
      <h1 className="auth-form__title">{title}</h1>
      <p className="auth-form__lead">{lead}</p>
      {children}
      {error && <p className="auth-form__error" role="alert">{error}</p>}
      <button type="submit" className="auth-form__submit" disabled={busy}>
        {busy ? 'One moment' : submitLabel}
      </button>
      {switchLabel && (
        <p className="auth-form__switch">
          {switchText}{' '}
          <button type="button" onClick={onSwitch}>{switchLabel}</button>
        </p>
      )}
    </form>
  );
}

export default AuthForm;
