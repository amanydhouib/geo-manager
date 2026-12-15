import { useState } from 'react';
import FolderCard from '../FolderCard/FolderCard';
import './ModuleFolders.css';

// "Seven rooms. One manager.": the office's modules as case files floating over the night desk.
// The floating loops, so it has a pause button (AGENTS.md §6.3); reduced motion keeps them still.
function ModuleFolders({ folders, site }) {
  const [paused, setPaused] = useState(false);

  return (
    <section
      className={`module-folders${paused ? ' module-folders--paused' : ''}`}
      aria-labelledby="module-folders-title"
    >
      <div className="module-folders__inner wrap">
        <header className="module-folders__head">
          <p className="module-folders__eyebrow">{folders.eyebrow}</p>
          <h2 id="module-folders-title" className="module-folders__title">{folders.heading}</h2>
          <p className="module-folders__text">{folders.text}</p>
          <p className="module-folders__hint" aria-hidden="true">{folders.hint} <span>↓</span></p>
          <button
            type="button"
            className="module-folders__pause"
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? folders.play : folders.pause}
          </button>
        </header>
        <div className="module-folders__desk">
          <ul className="module-folders__pile">
            {folders.items.map((item, i) => (
              <li key={item.id} className="module-folders__item">
                <FolderCard
                  item={item}
                  number={i + 1}
                  open={item.id === folders.open}
                  sample={folders.sample}
                  href={`${site.appUrl}/?station=${item.id}`}
                />
              </li>
            ))}
          </ul>
          <p className="module-folders__note" aria-hidden="true">{folders.note} <span>♡</span></p>
          <span className="module-folders__pen" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

export default ModuleFolders;
