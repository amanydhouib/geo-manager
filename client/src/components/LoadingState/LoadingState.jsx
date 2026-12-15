// Shown while a page waits for the API: grey placeholder bars (a "skeleton") and a label for
// screen readers.
import './LoadingState.css';

function LoadingState({ label = 'Loading' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="loading-state__bar" />
      <span className="loading-state__bar loading-state__bar--short" />
      <span className="loading-state__bar" />
      <span className="loading-state__label">{label}…</span>
    </div>
  );
}

export default LoadingState;
