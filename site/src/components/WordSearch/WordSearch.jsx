import { useState } from 'react';
import './WordSearch.css';

// Every grid cell on the straight line from the first click to the second ("row-col" keys).
function cellsBetween([r1, c1], [r2, c2]) {
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const steps = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  return Array.from({ length: steps + 1 }, (_, i) => `${r1 + dr * i}-${c1 + dc * i}`);
}

// true when two [row, col] cells are the same.
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

// Click the first letter of a word, then its last. Found words strike through.
function WordSearch({ puzzle, onSolved }) {
  const [start, setStart] = useState(null);
  const [found, setFound] = useState([]);
  const [miss, setMiss] = useState(false);

  const foundCells = new Set(puzzle.words.filter((w) => found.includes(w.id)).flatMap((w) => cellsBetween(w.from, w.to)));

  function pick(r, c) {
    if (!start) {
      setStart([r, c]);
      setMiss(false);
      return;
    }
    const end = [r, c];
    const word = puzzle.words.find((w) => !found.includes(w.id)
      && ((same(w.from, start) && same(w.to, end)) || (same(w.from, end) && same(w.to, start))));
    setStart(null);
    if (!word) {
      setMiss(true);
      return;
    }
    const next = [...found, word.id];
    setFound(next);
    if (next.length === puzzle.words.length) onSolved('FOUND');
  }

  return (
    <div className="word-search">
      <h3 className="word-search__title">{puzzle.title}</h3>
      <p className="word-search__hint">{puzzle.hint}</p>
      <div className="word-search__grid" role="grid" aria-label="Word search">
        {puzzle.grid.map((row, r) => (
          <div key={`row-${row}`} className="word-search__row" role="row">
            {row.split('').map((ch, c) => {
              const id = `${r}-${c}`;
              const isStart = start && start[0] === r && start[1] === c;
              return (
                <button
                  key={id}
                  type="button"
                  role="gridcell"
                  className={`word-search__cell ${foundCells.has(id) ? 'word-search__cell--found' : ''} ${isStart ? 'word-search__cell--start' : ''}`}
                  onClick={() => pick(r, c)}
                  aria-label={`${ch}, row ${r + 1}, column ${c + 1}`}
                  aria-pressed={Boolean(isStart)}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="word-search__status" aria-live="polite">
        {miss ? 'Not a word from the list. Try another pair.' : `${found.length} of ${puzzle.words.length} found`}
      </p>
      <ul className="word-search__list">
        {puzzle.words.map((w) => (
          <li key={w.id} className={found.includes(w.id) ? 'word-search__word--found' : undefined}>{w.word}</li>
        ))}
      </ul>
    </div>
  );
}

export default WordSearch;
