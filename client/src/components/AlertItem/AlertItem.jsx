import './AlertItem.css';

// "2026-12-15" -> "15 Dec" (or "–" when there is no date).
function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// One alert as an inbox row: unread-style dot, bold subject, date, and a one-line preview.
function AlertItem({ alert }) {
  return (
    <li className={`alert-item alert-item--${alert.severity}`}>
      <span className="alert-item__dot" aria-label={alert.severity === 'high' ? 'Urgent' : 'Worth a look'} />
      <div className="alert-item__body">
        <p className="alert-item__line">
          <span className="alert-item__title">{alert.title}</span>
          <span className="alert-item__date num">{formatDate(alert.date)}</span>
        </p>
        <p className="alert-item__detail">{alert.detail}</p>
        {alert.engineName && <span className="alert-item__engine">{alert.engineName}</span>}
      </div>
    </li>
  );
}

export default AlertItem;
