import { useState, useEffect } from 'react';
import { startLetterRain } from '../../lib/letterRain';
import './LetterRain.css';

// Drops physical letter tiles over the page when `word` is set; clears itself after a few seconds.
function LetterRain({ word, runKey }) {
  const [canvas, setCanvas] = useState(null);

  useEffect(() => {
    if (!canvas || !word) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    return startLetterRain(canvas, word);
  }, [canvas, word, runKey]);

  return <canvas className="letter-rain" ref={setCanvas} aria-hidden="true" />;
}

export default LetterRain;
