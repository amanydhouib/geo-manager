import { useState } from 'react';
import TextField from '../TextField/TextField';
import './PasswordField.css';

// A password input with a Show / Hide toggle.
function PasswordField({ id, label = 'Password', hint, ...input }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-field">
      <TextField id={id} label={label} hint={hint} type={visible ? 'text' : 'password'} maxLength={128} {...input} />
      <button
        type="button"
        className="password-field__toggle"
        onClick={() => setVisible(!visible)}
        aria-pressed={visible}
        aria-controls={id}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

export default PasswordField;
