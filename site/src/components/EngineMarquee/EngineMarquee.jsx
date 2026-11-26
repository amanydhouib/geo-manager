import { useState } from 'react';
import './EngineMarquee.css';

// The six engines in chunky extruded letters, running past. It loops past 5 s, so it can pause.
function EngineMarquee({ engines }) {
  const [paused, setPaused] = useState(false);
  const loop = [...engines, ...engines];

  return (
    <section className={`engine-marquee ${paused ? 'engine-marquee--paused' : ''}`} aria-labelledby="engine-marquee-title">
      <h2 id="engine-marquee-title" className="sr-only">The six AI engines GEO Manager tracks</h2>
      <div className="engine-marquee__belt">
        <ul className="engine-marquee__row">
          {loop.map((e, i) => (
            <li key={`${e.id}-${i < engines.length ? 'a' : 'b'}`} aria-hidden={i >= engines.length}>{e.name}</li>
          ))}
        </ul>
      </div>
      <button type="button" className="engine-marquee__toggle" onClick={() => setPaused(!paused)} aria-pressed={paused}>
        {paused ? 'Play the engine list' : 'Pause the engine list'}
      </button>
    </section>
  );
}

export default EngineMarquee;
