import './MissionObjective.css';

// The HUD line that always says what to do next.
function MissionObjective({ objective, onGo }) {
  return (
    <div className="mission-objective" role="status" aria-live="polite">
      <span className="mission-objective__tag">Objective</span>
      <p className="mission-objective__text">
        <strong>{objective.verb}</strong> {objective.text}
      </p>
      <button type="button" className="mission-objective__go" onClick={onGo}>
        Go
      </button>
    </div>
  );
}

export default MissionObjective;
