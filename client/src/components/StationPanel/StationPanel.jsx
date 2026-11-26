import Icon from '../Icon/Icon';
import StationContent from '../StationContent/StationContent';
import './StationPanel.css';

// The panel that slides in beside an object once the camera arrives.
function StationPanel({ station, brand, onClose, onNavigate, onActionChanged, onBoothUpdate, onRunComplete }) {
  return (
    <aside className="station-panel" aria-labelledby="station-panel-title">
      <header className="station-panel__header">
        <div>
          <p className="station-panel__eyebrow">{station.label}</p>
          <h1 id="station-panel-title" className="station-panel__title">{station.title}</h1>
        </div>
        <button type="button" className="station-panel__back" onClick={onClose}>
          <Icon name="arrowRight" size={16} className="station-panel__back-icon" />
          Back to the room
        </button>
      </header>
      <div className="station-panel__body">
        <StationContent
          station={station}
          brand={brand}
          onNavigate={onNavigate}
          onActionChanged={onActionChanged}
          onBoothUpdate={onBoothUpdate}
          onRunComplete={onRunComplete}
        />
      </div>
    </aside>
  );
}

export default StationPanel;
