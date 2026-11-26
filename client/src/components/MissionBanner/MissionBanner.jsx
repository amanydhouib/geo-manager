import './MissionBanner.css';

// Full-width banner when a task is finished: big headline, the task, what it should move.
function MissionBanner({ headline, title, detail }) {
  return (
    <div className="mission-banner" role="status" aria-live="assertive">
      <div className="mission-banner__band">
        <p className="mission-banner__headline">{headline}</p>
        <p className="mission-banner__title">{title}</p>
        <p className="mission-banner__detail">{detail}</p>
      </div>
    </div>
  );
}

export default MissionBanner;
