import './OfficeHotspot.css';

// A clickable point pinned to an object in the room (the scene moves it every frame).
// The objective's hotspot becomes a waypoint: amber marker plus live distance.
function OfficeHotspot({ station, isObjective, onSelect }) {
  return (
    <button
      type="button"
      className={`office-hotspot ${isObjective ? 'office-hotspot--objective' : ''}`}
      data-hotspot={station.id}
      onClick={() => onSelect(station.id)}
      aria-label={`${station.label}: ${station.title}${isObjective ? ' (current objective)' : ''}`}
    >
      <span className="office-hotspot__mark" aria-hidden="true">
        {isObjective && <span className="office-hotspot__diamond" />}
      </span>
      <span className="office-hotspot__label" aria-hidden="true">
        {isObjective ? 'Objective' : station.label}
        {isObjective && <span className="office-hotspot__distance num" data-distance="" />}
      </span>
    </button>
  );
}

export default OfficeHotspot;
