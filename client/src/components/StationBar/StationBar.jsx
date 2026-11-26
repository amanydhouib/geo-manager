import './StationBar.css';

// The pill bar along the bottom: every object in the room, one tap away.
function StationBar({ stations, focusedId, objectiveId, onSelect }) {
  return (
    <nav className="station-bar" aria-label="Places in the office">
      <ul className="station-bar__list">
        {stations.map((station) => (
          <li key={station.id}>
            <button
              type="button"
              className={`station-bar__item ${focusedId === station.id ? 'station-bar__item--current' : ''}`}
              onClick={() => onSelect(station.id)}
              aria-current={focusedId === station.id ? 'location' : undefined}
            >
              {objectiveId === station.id && <span className="station-bar__waypoint" aria-label="Objective" />}
              {station.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default StationBar;
