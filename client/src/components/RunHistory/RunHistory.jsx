import './RunHistory.css';

// When a call was made, e.g. "15 Dec, 14:05".
function formatTime(iso) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Recent calls, newest first, with the result of each. Sample answers, answers from the weekly
// check and demo-hint calls are tagged, so a booth call can be told apart from the rest.
function RunHistory({ runs }) {
  return (
    <ul className="run-history">
      {runs.map((run) => (
        <li key={run.id} className="run-history__item">
          <span className={`run-history__light run-history__light--${run.mentioned ? (run.position === 1 ? 'win' : 'ok') : 'miss'}`} aria-hidden="true" />
          <span className="run-history__prompt">
            {run.model === 'sample data' && <span className="run-history__sample">Sample</span>}
            {run.source === 'weekly' && <span className="run-history__sample">Weekly</span>}
            {run.model.endsWith('demo hint') && <span className="run-history__sample">Demo hint</span>}
            {run.prompt}
          </span>
          <span className="run-history__result num">{run.mentioned ? `#${run.position}` : 'Not named'}</span>
          <span className="run-history__time num">{formatTime(run.createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}

export default RunHistory;
