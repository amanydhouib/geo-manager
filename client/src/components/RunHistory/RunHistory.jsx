import './RunHistory.css';

function formatTime(iso) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Recent calls, newest first, with the result of each. Answers from a sample office are tagged.
function RunHistory({ runs }) {
  return (
    <ul className="run-history">
      {runs.map((run) => (
        <li key={run.id} className="run-history__item">
          <span className={`run-history__light run-history__light--${run.mentioned ? (run.position === 1 ? 'win' : 'ok') : 'miss'}`} aria-hidden="true" />
          <span className="run-history__prompt">
            {run.model === 'sample data' && <span className="run-history__sample">Sample</span>}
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
