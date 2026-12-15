import { useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createDeskScene, loadDeskFonts } from '../../lib/deskScene';
import DeskHeroCard from '../DeskHeroCard/DeskHeroCard';
import DeskPageCaption from '../DeskPageCaption/DeskPageCaption';
import './DeskStory.css';

gsap.registerPlugin(ScrollTrigger);

// The home page's opening: a dark desk, a lamp that switches on, then the scroll carries the
// camera to the process book, opens it and turns its five pages, then slides down the desk to the
// folders. One sticky canvas, no cuts.
function DeskStory({ hero, desk, site }) {
  const [section, setSection] = useState(null);
  const [host, setHost] = useState(null);
  const [lit, setLit] = useState(false);
  const [page, setPage] = useState(-1);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!section || !host) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let controller = null;
    let trigger = null;
    let cancelled = false;
    const proxy = { p: 0 };

    function onPointer(e) {
      if (controller) controller.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    }

    loadDeskFonts().then(() => {
      if (cancelled) return;
      try {
        controller = createDeskScene(host, desk, { reduced, onPage: setPage, onLit: () => setLit(true) });
      } catch {
        setFailed(true);
        setLit(true);
        return;
      }
      trigger = gsap.to(proxy, {
        p: 1,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.8 },
        onUpdate: () => {
          controller.setScroll(proxy.p);
          section.style.setProperty('--p', proxy.p.toFixed(4));
        },
      });
      if (!reduced) window.addEventListener('pointermove', onPointer);
    });

    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', onPointer);
      if (trigger) {
        trigger.scrollTrigger.kill();
        trigger.kill();
      }
      if (controller) controller.dispose();
    };
  }, [section, host, desk]);

  return (
    <section ref={setSection} className={`desk-story ${lit ? 'desk-story--lit' : ''} ${failed ? 'desk-story--flat' : ''}`} aria-label="The manager's desk">
      <div className="desk-story__stage">
        <div ref={setHost} className="desk-story__canvas" aria-hidden="true" />
        <DeskHeroCard hero={hero} site={site} />
        <div className="desk-story__intro">
          <h2 className="desk-story__intro-title">{desk.processIntro.heading}</h2>
          <p className="desk-story__intro-text">{desk.processIntro.text}</p>
        </div>
        <div className="desk-story__captions">
          <DeskPageCaption pages={desk.pages} page={page} />
        </div>
        <p className="desk-story__hint" aria-hidden="true">Scroll to open the book</p>
      </div>
      <ol className="sr-only">
        {desk.pages.map((step) => (
          <li key={step.id}>{`${step.title}. ${step.text}`}</li>
        ))}
      </ol>
    </section>
  );
}

export default DeskStory;
