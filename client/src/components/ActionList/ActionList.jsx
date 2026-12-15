import './ActionList.css';

const IMPACT_LABEL = { high: 'High', medium: 'Medium', low: 'Low' };
const STATUS_LABEL = { todo: 'To do', in_progress: 'In progress', done: 'Done' };

// "2026-12-15" -> "15 Dec" (or "–" when there is no date).
function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// The task list, like a mail inbox: pick a row to read it in the pane below.
function ActionList({ actions, selectedId, onSelect }) {
  return (
    <table className="action-list">
      <thead>
        <tr>
          <th scope="col" className="action-list__index">#</th>
          <th scope="col">Task</th>
          <th scope="col" className="action-list__optional">Impact</th>
          <th scope="col" className="action-list__optional">Owner</th>
          <th scope="col">Due</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {actions.map((action, i) => {
          const selected = action.id === selectedId;
          return (
            <tr
              key={action.id}
              className={`action-list__row ${selected ? 'action-list__row--selected' : ''} ${action.status === 'done' ? 'action-list__row--done' : ''}`}
              onClick={() => onSelect(action.id)}
            >
              <td className="action-list__index num">{i + 1}</td>
              <td>
                <button className="action-list__title" aria-current={selected ? 'true' : undefined}>
                  {action.title}
                </button>
              </td>
              <td className="action-list__optional">
                <span className={`action-list__impact action-list__impact--${action.impact}`}>{IMPACT_LABEL[action.impact]}</span>
              </td>
              <td className="action-list__optional">{action.owner}</td>
              <td className="num action-list__nowrap">{formatDate(action.dueDate)}</td>
              <td className="action-list__nowrap">
                <span className={`action-list__status action-list__status--${action.status}`} aria-hidden="true" />
                <span className="action-list__status-text">{STATUS_LABEL[action.status]}</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default ActionList;
