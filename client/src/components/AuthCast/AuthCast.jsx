import { useState, useEffect } from 'react';
import { createAuthCast } from '../../lib/authCast';
import './AuthCast.css';

// Maestro, Pip, Zuzu, Orbit and Bea sitting on the top edge of the account card. Decorative:
// hidden from screen readers, and simply absent when the browser has no WebGL.
function AuthCast() {
  const [host, setHost] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!host) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cast = null;
    let hello = 0;
    try {
      cast = createAuthCast(host, { reduced });
      if (!reduced) hello = setTimeout(() => cast.cheer(), 500);
    } catch {
      requestAnimationFrame(() => setFailed(true));
    }
    return () => {
      clearTimeout(hello);
      if (cast) cast.dispose();
    };
  }, [host]);

  if (failed) return null;
  return <div ref={setHost} className="auth-cast" aria-hidden="true" />;
}

export default AuthCast;
