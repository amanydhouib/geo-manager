// Shown when a page loaded fine but has nothing to show yet (e.g. a new business with no runs).
import './EmptyState.css';

function EmptyState({ title, message }) {
  return (
    <div className="empty-state">
      <p className="empty-state__title">{title}</p>
      {message && <p className="empty-state__message">{message}</p>}
    </div>
  );
}

export default EmptyState;
