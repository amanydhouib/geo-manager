import { useState } from 'react';
import { subscribeNewsletter } from '../../services/api';
import './NewsletterForm.css';

// The words and the form written on the pigeon's card. After sending, the card says thanks.
function NewsletterForm({ copy, onDone }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');

  function submit(e) {
    e.preventDefault();
    setStatus('sending');
    subscribeNewsletter(email)
      .then(() => { setStatus('done'); onDone(); })
      .catch(() => setStatus('invalid'));
  }

  const lines = status === 'done' ? copy.thanks : copy.heading;

  return (
    <div className="newsletter-form">
      <h2 id="newsletter-title" className="newsletter-form__title">
        {lines.map((line) => <span key={line}>{line}</span>)}
      </h2>
      {status !== 'done' && (
        <form className="newsletter-form__row" onSubmit={submit} noValidate>
          <label className="sr-only" htmlFor="newsletter-email">{copy.label}</label>
          <input
            id="newsletter-email"
            className="newsletter-form__input"
            type="email"
            autoComplete="email"
            placeholder={copy.placeholder}
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (status === 'invalid') setStatus('idle'); }}
            aria-invalid={status === 'invalid'}
            aria-describedby="newsletter-note"
            autoFocus
            required
          />
          <button className="newsletter-form__send" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? copy.sending : copy.send}
          </button>
        </form>
      )}
      <p id="newsletter-note" className="newsletter-form__small" role={status === 'invalid' ? 'alert' : undefined}>
        {status === 'invalid' ? copy.invalid : copy.small}
      </p>
    </div>
  );
}

export default NewsletterForm;
