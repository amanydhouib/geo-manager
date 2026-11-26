import { useState, useEffect } from 'react';
import './GazetteWanted.css';

// A poster pasted into the Gazette: numbered requirements, colour blocks, a cut-out chair and a
// red pen line that draws itself down to "your spot" when the poster scrolls into view.
function GazetteWanted({ wanted }) {
  const [node, setNode] = useState(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (!node) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setDrawn(true);
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(node);
    return () => io.disconnect();
  }, [node]);

  return (
    <section ref={setNode} className={`gazette-wanted ${drawn ? 'gazette-wanted--drawn' : ''}`} aria-labelledby="wanted-title">
      <h2 id="wanted-title" className="sr-only">{wanted.title}</h2>
      <div className="gazette-wanted__sheet">
        <div className="gazette-wanted__top">
          <p className="gazette-wanted__heading">{wanted.heading}</p>
          <p className="gazette-wanted__label">{wanted.label[0]}<br />{wanted.label[1]}</p>
          <span className="gazette-wanted__square" aria-hidden="true" />
          <ol className="gazette-wanted__list">
            {wanted.items.map((item, i) => (
              <li key={item}><sup>{String(i + 1).padStart(2, '0')}.</sup> {item}</li>
            ))}
          </ol>
        </div>
        <div className="gazette-wanted__side" aria-hidden="true" />
        <div className="gazette-wanted__left">
          <span className="gazette-wanted__blob" aria-hidden="true" />
          <img className="gazette-wanted__chair" src="/stickers/chair-lounge.png" alt="" loading="lazy" />
          <p className="gazette-wanted__foot">{wanted.subject}</p>
        </div>
        <div className="gazette-wanted__right">
          <span className="gazette-wanted__shape" aria-hidden="true" />
          <p className="gazette-wanted__foot gazette-wanted__foot--readers">
            {wanted.readers.map((r, i) => <span key={r}><sup>{`0${i + 1}.`}</sup> {r}</span>)}
          </p>
        </div>
        <svg className="gazette-wanted__pen" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength="1" d="M120 140 C 260 150, 380 120, 470 118 L 498 96 L 512 128 C 560 140, 640 126, 700 134 L 706 260 C 712 420, 700 560, 708 690 L 690 712 L 724 716 C 720 760, 716 800, 718 850 M 330 480 C 360 520, 300 560, 360 590 C 400 610, 300 650, 330 690 C 360 760, 300 820, 420 860 C 500 880, 560 900, 620 912" />
        </svg>
        <span className="gazette-wanted__spot">{wanted.spot}</span>
      </div>
    </section>
  );
}

export default GazetteWanted;
