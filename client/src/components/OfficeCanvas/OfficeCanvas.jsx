import { useState, useEffect } from 'react';
import { createOfficeScene } from '../../lib/officeScene';
import './OfficeCanvas.css';

// Hosts the three.js office. The host element arrives through a callback ref (a state setter),
// the scene is created in an effect, and the controller is handed up through onReady.
// Children (hotspot buttons) are positioned by the scene every frame.
function OfficeCanvas({ palette, onReady, onFlyChange, onError, children }) {
  const [host, setHost] = useState(null);

  useEffect(() => {
    if (!host) return undefined;
    let controller = null;
    try {
      controller = createOfficeScene(host, { onFlyChange, palette });
    } catch {
      onError('Your browser could not start the 3D office (WebGL is unavailable).');
      return undefined;
    }
    onReady(controller);
    return () => {
      controller.dispose();
      onReady(null);
    };
  }, [host, palette, onReady, onFlyChange, onError]);

  return (
    <div className="office-canvas" ref={setHost}>
      {children}
    </div>
  );
}

export default OfficeCanvas;
