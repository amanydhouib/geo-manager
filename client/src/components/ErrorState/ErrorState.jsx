// Shown when an API call failed: the server's message and, if given, a "Try again" button.
import Icon from '../Icon/Icon';
import './ErrorState.css';

function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <Icon name="alert" size={20} />
      <div>
        <p className="error-state__title">This didn’t load.</p>
        <p className="error-state__message">{message}</p>
      </div>
      {onRetry && (
        <button className="error-state__retry pill-button pill-button--secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorState;
