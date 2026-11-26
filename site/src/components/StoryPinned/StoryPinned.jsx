import { useState, useEffect } from 'react';
import './StoryPinned.css';

// The page's scroll moment: the section pins while giant words slide past and the rank card
// climbs from #5 to #1. Progress (0..1) comes from where the section sits in the viewport.
function StoryPinned({ story }) {
  const [section, setSection] = useState(null);
  const [progress, setProgress] = useState(0);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    if (!section) return undefined;
    let frame = 0;
    function measure() {
      frame = 0;
      const r = section.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      setProgress(p);
      // Slide the track so the word for this point of the scroll sits in the middle of the screen.
      const words = [...section.querySelectorAll('.story-pinned__word')];
      const centres = words.map((w) => w.offsetLeft + w.offsetWidth / 2);
      const at = Math.min(words.length - 1, Math.max(0, p * words.length - 0.5));
      const i = Math.floor(at);
      const t = at - i;
      const centre = centres[i] + ((centres[Math.min(i + 1, centres.length - 1)] - centres[i]) * t);
      setShift(window.innerWidth / 2 - centre);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    frame = requestAnimationFrame(measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [section]);

  const count = story.steps.length;
  const index = Math.min(count - 1, Math.floor(progress * count));
  const step = story.steps[index];

  return (
    <section className="story-pinned" ref={setSection} aria-labelledby="story-title" style={{ '--shift': `${shift}px` }}>
      <div className="story-pinned__sticky">
        <h2 id="story-title" className="story-pinned__title wrap">{story.heading}</h2>

        <div className="story-pinned__track" aria-hidden="true">
          {story.steps.map((s, i) => (
            <span key={s.id} className={`story-pinned__word ${i === index ? 'story-pinned__word--on' : ''}`}>{s.word}</span>
          ))}
        </div>

        <div className="story-pinned__card" aria-live="polite">
          <span key={step.id} className="story-pinned__rank num">#{step.rank}</span>
          <p className="story-pinned__step">{step.word}</p>
          <p className="story-pinned__line">{step.line}</p>
          <ol className="story-pinned__dots" aria-label="Steps">
            {story.steps.map((s, i) => (
              <li key={s.id} className={i <= index ? 'story-pinned__dot--on' : undefined}>
                <span className="sr-only">{s.word}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default StoryPinned;
