import { useState, useEffect } from 'react';
import './Preloader.css';

const MIN_MS = 1100;

// The entrance: Bea rides a loading bar to 100%, then the curtain jumps away.
function Preloader({ onDone }) {
  const [percent, setPercent] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const started = performance.now();
    let frame = 0;
    let doneTimer = 0;
    let fontsReady = false;
    document.fonts.ready.then(() => { fontsReady = true; });
    function tick(now) {
      const t = Math.min(1, (now - started) / (reduced ? 1 : MIN_MS));
      const shown = fontsReady ? t : Math.min(t, 0.9);
      setPercent(Math.round(shown * 100));
      if (shown < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      setLeaving(true);
      doneTimer = setTimeout(() => onDone(false), reduced ? 0 : 650);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div className={`preloader ${leaving ? 'preloader--leaving' : ''}`} role="status" aria-live="polite">
      <p className="preloader__word" aria-hidden="true">geo manager</p>
      <div className="preloader__track">
        <span className="preloader__fill" style={{ width: `${percent}%` }} />
        <span className="preloader__rider" style={{ left: `${percent}%` }} aria-hidden="true">
          <span className="preloader__eye" />
          <span className="preloader__eye" />
        </span>
      </div>
      <p className="preloader__percent num">{percent}%</p>
      <span className="sr-only">Loading GEO Manager</span>
    </div>
  );
}

export default Preloader;
