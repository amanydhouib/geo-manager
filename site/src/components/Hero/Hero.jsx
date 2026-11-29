import { useState } from 'react';
import CastStage from '../CastStage/CastStage';
import './Hero.css';

// First screen: the category in giant serif type, the cast tumbling onto the words.
function Hero({ hero, site, castIds }) {
  const [host, setHost] = useState(null);
  const words = hero.titleBig.split(' ');

  return (
    <section className="hero" ref={setHost} data-enter aria-labelledby="hero-title">
      <div className="hero__top wrap">
        <p className="hero__eyebrow">{hero.eyebrow}</p>
        <p className="hero__fact">
          <span className="hero__fact-value num">{hero.fact.value}</span>
          <span>{hero.fact.label}</span>
        </p>
      </div>

      <h1 id="hero-title" className="hero__title wrap">
        <span className="hero__big">
          {words.map((w) => (
            <span key={w} className="hero__word" data-obstacle="wide" data-inset="0.14">{w}</span>
          ))}
        </span>
        <span className="hero__small" data-obstacle="wide" data-inset="0.1">{hero.titleSmall}</span>
      </h1>

      <div className="hero__bottom wrap">
        <p className="hero__sub" data-obstacle>{hero.sub}</p>
        <div className="hero__actions" data-obstacle>
          <a className="btn" href={site.signUpUrl}>{site.primaryAction}</a>
          <a className="btn btn--light" href={site.appUrl}>{site.secondaryAction}</a>
        </div>
      </div>

      <p className="hero__hint" aria-hidden="true">Grab the toys. Double-click for a surprise.</p>
      <CastStage host={host} castIds={castIds} />
    </section>
  );
}

export default Hero;
