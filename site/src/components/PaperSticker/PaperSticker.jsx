import { useState, useEffect } from 'react';
import { paperAgent } from '../../lib/paperCast';
import './PaperSticker.css';

// One cut-paper agent drawn on a small canvas, used like a sticker (folders, cards).
function PaperSticker({ agent, className = '' }) {
  const [canvas, setCanvas] = useState(null);

  useEffect(() => {
    if (!canvas) return undefined;
    let active = true;
    document.fonts.load('700 40px "Caveat"').catch(() => {}).then(() => {
      if (!active) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      paperAgent(ctx, agent, canvas.width * 0.42, canvas.height * 0.58, 0.95, 3);
    });
    return () => { active = false; };
  }, [canvas, agent]);

  return <canvas ref={setCanvas} className={`paper-sticker ${className}`} width="460" height="460" aria-hidden="true" />;
}

export default PaperSticker;
