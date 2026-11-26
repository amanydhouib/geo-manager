import './LoadingState.css';

// A full-screen wait, so the footer never shows first. variant="night" matches the desk.
function LoadingState({ label = 'Loading', variant }) {
  return (
    <div className={`loading-state ${variant ? `loading-state--${variant}` : ''}`} role="status" aria-live="polite">
      <span className="loading-state__dot" />
      <span className="loading-state__dot" />
      <span className="loading-state__dot" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export default LoadingState;
