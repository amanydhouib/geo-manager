import './ActionDetail.css';

const IMPACT_LABEL = { high: 'High impact', medium: 'Medium impact', low: 'Low impact' };
const EFFORT_LABEL = { S: 'Small effort', M: 'Medium effort', L: 'Large effort' };
const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

// "2026-12-15" -> "15 Dec" (or "–" when there is no date).
function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

// The reading pane under the task list: a header block like a message, then the reason.
function ActionDetail({ action, isUpdating, onStatusChange }) {
  return (
    <article className="action-detail">
      <dl className="action-detail__header">
        <dt>Task</dt>
        <dd className="action-detail__title">{action.title}</dd>
        <dt>Owner</dt>
        <dd>{action.owner}</dd>
        <dt>Due</dt>
        <dd className="num">{formatDate(action.dueDate)}</dd>
        <dt>Estimate</dt>
        <dd>
          {IMPACT_LABEL[action.impact]}, {EFFORT_LABEL[action.effort].toLowerCase()}
          {action.evidence === 'verified' && <span className="action-detail__verified">Checked on site</span>}
        </dd>
      </dl>

      <p className="action-detail__why">{action.why}</p>

      <label className="action-detail__status">
        <span>Status</span>
        <select value={action.status} disabled={isUpdating} onChange={(e) => onStatusChange(action.id, e.target.value)}>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </label>
    </article>
  );
}

export default ActionDetail;
