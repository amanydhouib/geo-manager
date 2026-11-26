import './OfficeSplash.css';

// The entrance: this week's mission on a dark card, a loading count, then "Click to enter".
function OfficeSplash({ appName, period, headline, progress, onEnter, hint = 'Drag to look around. Pick a place to open it.' }) {
  const ready = progress >= 100;

  return (
    <div className="office-splash">
      <p className="office-splash__brand">{appName}</p>
      <div className="office-splash__card">
        <p className="office-splash__eyebrow">{period || 'This week'}</p>
        <h1 className="office-splash__title">This week’s mission</h1>
        <p className="office-splash__headline">{headline || 'Preparing your briefing…'}</p>
      </div>
      {ready ? (
        <button type="button" className="pill-button office-splash__enter" onClick={onEnter} autoFocus>
          Click to enter the office
        </button>
      ) : (
        <p className="office-splash__progress num" role="status" aria-live="polite">
          {progress}%
        </p>
      )}
      <p className="office-splash__hint">{hint}</p>
    </div>
  );
}

export default OfficeSplash;
