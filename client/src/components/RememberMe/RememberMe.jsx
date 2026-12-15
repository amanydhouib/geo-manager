import './RememberMe.css';

// "Remember me": stay signed in on this device until you sign out.
function RememberMe({ id, checked, onChange }) {
  return (
    <div className="remember-me">
      <input
        id={id}
        className="remember-me__box"
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={`${id}-hint`}
      />
      <label className="remember-me__label" htmlFor={id}>Remember me</label>
      <p id={`${id}-hint`} className="remember-me__hint">
        {checked
          ? 'You stay signed in on this device until you sign out. Leave it off on a shared computer.'
          : 'You are signed out when you close the browser.'}
      </p>
    </div>
  );
}

export default RememberMe;
