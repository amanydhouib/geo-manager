// Shown when the website could not load its words from the API: the message and "Try again".
import './ErrorState.css';

function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <p className="error-state__title">This page didn’t load.</p>
      <p>{message}</p>
      {onRetry && <button type="button" className="btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export default ErrorState;
