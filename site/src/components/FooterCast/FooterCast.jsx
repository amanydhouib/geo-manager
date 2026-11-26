import { useState, useEffect } from 'react';
import { createFooterCast } from '../../lib/footerCast';
import CastSilhouettes from '../CastSilhouettes/CastSilhouettes';
import './FooterCast.css';

// The five agents standing in their places along the footer. Falls back to silhouettes without WebGL.
function FooterCast() {
  const [host, setHost] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!host) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cast = null;
    try {
      cast = createFooterCast(host, { reduced });
    } catch {
      requestAnimationFrame(() => setFailed(true));
    }
    return () => { if (cast) cast.dispose(); };
  }, [host]);

  if (failed) return <CastSilhouettes />;
  return <div ref={setHost} className="footer-cast" aria-hidden="true" />;
}

export default FooterCast;
