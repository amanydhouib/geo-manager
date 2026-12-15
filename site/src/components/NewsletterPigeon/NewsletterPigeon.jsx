import { useState, useEffect } from 'react';
import NewsletterForm from '../NewsletterForm/NewsletterForm';
import './NewsletterPigeon.css';

const SEEN_KEY = 'newsletter-v1';

// The newsletter pop-up: a pigeon flies up holding a card with the form on it. It comes once,
// when the "Get your first briefing" section (#contact) is well in view, and never again after
// Close it or Send. Pages without that section never show it.
function NewsletterPigeon({ copy }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(SEEN_KEY)) return undefined;
    function onScroll() {
      const closing = document.getElementById('contact');
      if (closing && closing.getBoundingClientRect().top < window.innerHeight * 0.5) {
        setOpen(true);
        window.removeEventListener('scroll', onScroll);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') close();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function remember() {
    window.localStorage.setItem(SEEN_KEY, String(Date.now()));
  }

  function close() {
    remember();
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="newsletter-pigeon" role="dialog" aria-modal="true" aria-labelledby="newsletter-title">
      <button type="button" className="newsletter-pigeon__backdrop" aria-hidden="true" tabIndex={-1} onClick={close} />
      <button type="button" className="newsletter-pigeon__close" onClick={close}>
        <svg className="newsletter-pigeon__x" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 3.5c9.4-.4 16.8 7 16.4 16.3-.3 9.3-7.6 16.7-16.7 16.6C10.6 36.3 3.3 29.2 3.6 19.8 3.9 10.8 11.2 3.9 20 3.5z" />
          <path d="M13.5 13.8l13 12.6M26.8 13.4L13.2 26.6" />
        </svg>
        <span>{copy.close}</span>
      </button>
      <div className="newsletter-pigeon__bird">
        <img className="newsletter-pigeon__img" src={copy.image} alt={copy.imageAlt} />
        <div className="newsletter-pigeon__card">
          <NewsletterForm copy={copy} onDone={remember} />
        </div>
      </div>
    </div>
  );
}

export default NewsletterPigeon;
