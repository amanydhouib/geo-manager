import { useState, useEffect } from 'react';
import { splitMentions } from '../../lib/highlight';
import './ChatDemo.css';

// An AI answer types itself out when the section comes into view; the brand lights up when named.
function ChatDemo({ demo }) {
  const [section, setSection] = useState(null);
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const total = demo.answer.length;

  useEffect(() => {
    if (!section) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      if (reduced) {
        setShown(total);
        return;
      }
      timer = setInterval(() => {
        setShown((n) => {
          if (n >= total) {
            clearInterval(timer);
            return n;
          }
          return Math.min(total, n + 3);
        });
      }, 28);
    }, { threshold: 0.45 });
    io.observe(section);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [section, total, run]);

  const segments = splitMentions(demo.answer.slice(0, shown), demo.brandAliases, demo.competitorAliases);
  const done = shown >= total;

  function replay() {
    setShown(0);
    setRun((r) => r + 1);
  }

  return (
    <section className="chat-demo" ref={setSection} aria-labelledby="chat-demo-title">
      <div className="chat-demo__inner wrap">
        <div className="chat-demo__copy">
          <h2 id="chat-demo-title" className="chat-demo__title">{demo.heading}</h2>
          <p className="chat-demo__text">{demo.text}</p>
          <button type="button" className="btn btn--light" onClick={replay} disabled={!done}>Replay the answer</button>
        </div>

        <div className="chat-demo__frame" role="group" aria-label="Example AI answer">
          <div className="chat-demo__bar">
            <span className="chat-demo__dot" />
            <span className="chat-demo__dot" />
            <span className="chat-demo__dot" />
            <span className="chat-demo__tag">Example answer</span>
          </div>
          <p className="chat-demo__question">{demo.question}</p>
          <p className="chat-demo__answer" aria-live="polite">
            {segments.map((s) => (
              <span key={s.start} className={s.kind ? `chat-demo__mark chat-demo__mark--${s.kind}` : undefined}>{s.text}</span>
            ))}
            {!done && <span className="chat-demo__caret" aria-hidden="true" />}
          </p>
          <p className={`chat-demo__verdict ${done ? 'chat-demo__verdict--on' : ''}`}>
            <span className="chat-demo__rank num">#2</span>
            {demo.brand}: {demo.verdict}
          </p>
        </div>
      </div>
    </section>
  );
}

export default ChatDemo;
