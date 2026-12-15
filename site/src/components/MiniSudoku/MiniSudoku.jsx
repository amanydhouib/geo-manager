import { useState } from 'react';
import './MiniSudoku.css';

const N = 6;
// A cell's key, "row-col".
const keyOf = (r, c) => `${r}-${c}`;

// True when the value at (r, c) repeats in its row, column or 2x3 box.
function clashes(grid, r, c) {
  const v = grid[r][c];
  if (!v) return false;
  for (let i = 0; i < N; i += 1) {
    if (i !== c && grid[r][i] === v) return true;
    if (i !== r && grid[i][c] === v) return true;
  }
  const br = Math.floor(r / 2) * 2;
  const bc = Math.floor(c / 3) * 3;
  for (let i = br; i < br + 2; i += 1) {
    for (let j = bc; j < bc + 3; j += 1) {
      if ((i !== r || j !== c) && grid[i][j] === v) return true;
    }
  }
  return false;
}

// A 6x6 sudoku: pick a square, then a number. Clashes show in red.
function MiniSudoku({ puzzle, onSolved }) {
  const [grid, setGrid] = useState(() => puzzle.givens.map((row) => [...row]));
  const [selected, setSelected] = useState(null);
  const [solved, setSolved] = useState(false);

  function place(value) {
    if (!selected || solved) return;
    const [r, c] = selected;
    if (puzzle.givens[r][c]) return;
    const next = grid.map((row) => [...row]);
    next[r][c] = value;
    setGrid(next);
    const full = next.every((row) => row.every(Boolean));
    const clean = next.every((row, i) => row.every((_, j) => !clashes(next, i, j)));
    if (full && clean) {
      setSolved(true);
      onSolved('RANKED');
    }
  }

  function onKey(e) {
    const n = Number(e.key);
    if (n >= 1 && n <= N) place(n);
    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') place(0);
  }

  return (
    <div className="mini-sudoku">
      <h3 className="mini-sudoku__title">{puzzle.title}</h3>
      <p className="mini-sudoku__hint">{puzzle.hint}</p>
      <div className="mini-sudoku__grid" role="grid" aria-label="Sudoku, 6 by 6" onKeyDown={onKey}>
        {grid.map((row, r) => row.map((v, c) => {
          const given = Boolean(puzzle.givens[r][c]);
          const isSel = selected && selected[0] === r && selected[1] === c;
          const cls = ['mini-sudoku__cell', given && 'mini-sudoku__cell--given', isSel && 'mini-sudoku__cell--selected', clashes(grid, r, c) && 'mini-sudoku__cell--clash', c === 2 && 'mini-sudoku__cell--box-r', r % 2 === 1 && r < 5 && 'mini-sudoku__cell--box-b'].filter(Boolean).join(' ');
          return (
            <button
              key={keyOf(r, c)}
              type="button"
              role="gridcell"
              className={cls}
              onClick={() => setSelected([r, c])}
              aria-label={`Row ${r + 1}, column ${c + 1}: ${v || 'empty'}${given ? ', given' : ''}`}
              aria-selected={Boolean(isSel)}
            >
              {v || ''}
            </button>
          );
        }))}
      </div>
      <div className="mini-sudoku__pad" aria-label="Numbers">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button key={n} type="button" className="mini-sudoku__key" onClick={() => place(n)} disabled={!selected || solved}>{n}</button>
        ))}
        <button type="button" className="mini-sudoku__key mini-sudoku__key--erase" onClick={() => place(0)} disabled={!selected || solved}>Erase</button>
      </div>
      <p className="mini-sudoku__status" aria-live="polite">{solved ? 'Solved. Every rank in its place.' : 'Pick a square, then a number.'}</p>
    </div>
  );
}

export default MiniSudoku;
