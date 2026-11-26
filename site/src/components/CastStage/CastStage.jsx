import { useState, useEffect } from 'react';
import { createCastStage } from '../../lib/castStage';
import './CastStage.css';

// Draws the physical toy cast over its parent section. The parent passes itself as `host`
// (events and obstacles are read from it); this component only owns the canvas layer.
function CastStage({ host, castIds }) {
  const [canvasHost, setCanvasHost] = useState(null);
  const [failed, setFailed] = useState(false);
  // A string key, so a new array with the same ids doesn't restart the physics.
  const castKey = castIds.join(',');

  useEffect(() => {
    if (!host || !canvasHost) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stage = null;
    try {
      stage = createCastStage(host, { canvasHost, obstacleSelector: '[data-obstacle]', castIds: castKey.split(','), reduced });
    } catch {
      setFailed(true);
      return undefined;
    }
    return () => stage.dispose();
  }, [host, canvasHost, castKey]);

  return <div className={`cast-stage ${failed ? 'cast-stage--still' : ''}`} ref={setCanvasHost} aria-hidden="true" />;
}

export default CastStage;
