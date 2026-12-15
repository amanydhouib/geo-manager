// The visibility score per engine (ChatGPT, Gemini...) as bars, with the change since last week.
// Used by VisibilityPage.
import DeltaBadge from '../DeltaBadge/DeltaBadge';
import './EngineBreakdown.css';

function EngineBreakdown({ engines }) {
  return (
    <ul className="engine-breakdown">
      {engines.map((engine) => (
        <li key={engine.engineId} className="engine-breakdown__row">
          <span className="engine-breakdown__name">{engine.name}</span>
          <span className="engine-breakdown__track" aria-hidden="true">
            <span className="engine-breakdown__fill" style={{ width: `${engine.score}%` }} />
          </span>
          <span className="engine-breakdown__score num">{engine.score}</span>
          <DeltaBadge value={engine.delta} />
        </li>
      ))}
    </ul>
  );
}

export default EngineBreakdown;
