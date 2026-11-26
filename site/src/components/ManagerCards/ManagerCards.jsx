import { useState } from 'react';
import MemoCard from '../MemoCard/MemoCard';
import './ManagerCards.css';

const THROW_PX = 110;

// A stack of the manager's index cards. Drag the top one away (or press Next) to send it to the back.
function ManagerCards({ cards }) {
  const [order, setOrder] = useState(() => cards.cards.map((c) => c.id));
  const [drag, setDrag] = useState(null);
  const byId = Object.fromEntries(cards.cards.map((c) => [c.id, c]));

  function next() {
    setOrder((o) => [...o.slice(1), o[0]]);
    setDrag(null);
  }

  function onPointerDown(e) {
    const startX = e.clientX;
    const startY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
    const el = e.currentTarget;
    let last = { x: 0, y: 0 };
    function move(ev) {
      last = { x: ev.clientX - startX, y: ev.clientY - startY };
      setDrag(last);
    }
    function up() {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      if (Math.hypot(last.x, last.y) > THROW_PX) next();
      else setDrag(null);
    }
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    setDrag(last);
  }

  const current = byId[order[0]];

  return (
    <section className="manager-cards" aria-labelledby="manager-cards-title">
      <div className="manager-cards__inner wrap">
        <div className="manager-cards__copy">
          <p className="manager-cards__eyebrow">{cards.eyebrow}</p>
          <h2 id="manager-cards-title" className="manager-cards__title">{cards.heading}</h2>
          <p className="manager-cards__text">{cards.text}</p>
          <div className="manager-cards__controls">
            <button type="button" className="btn btn--light" onClick={next}>Next card</button>
            <p className="manager-cards__count num" aria-live="polite">
              {`${cards.cards.findIndex((c) => c.id === current.id) + 1} / ${cards.cards.length}`}
              <span className="sr-only">{`. Maestro on ${current.topic}: ${current.text}`}</span>
            </p>
          </div>
        </div>
        <div className="manager-cards__stack">
          {order.slice().reverse().map((id) => (
            <MemoCard key={id} card={byId[id]} depth={order.indexOf(id)} drag={drag} onPointerDown={onPointerDown} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ManagerCards;
