import './CastSilhouettes.css';

// The cast as dark silhouettes peeking over the footer's edge. Each hops when pointed at.
function CastSilhouettes() {
  return (
    <div className="cast-silhouettes" aria-hidden="true">
      <svg className="cast-silhouettes__toy cast-silhouettes__toy--maestro" viewBox="0 0 120 170">
        <rect x="10" y="10" width="100" height="200" rx="50" />
        <rect x="104" y="96" width="34" height="46" rx="6" transform="rotate(-14 104 96)" />
      </svg>
      <svg className="cast-silhouettes__toy cast-silhouettes__toy--pip" viewBox="0 0 140 160">
        <circle cx="70" cy="100" r="62" />
        <rect x="67" y="12" width="6" height="40" />
        <circle cx="70" cy="12" r="11" />
      </svg>
      <svg className="cast-silhouettes__toy cast-silhouettes__toy--zuzu" viewBox="0 0 160 160">
        <ellipse cx="80" cy="112" rx="70" ry="60" />
        <rect x="18" y="44" width="124" height="10" rx="5" />
        <rect x="46" y="10" width="68" height="40" rx="8" />
      </svg>
      <svg className="cast-silhouettes__toy cast-silhouettes__toy--orbit" viewBox="0 0 180 150">
        <circle cx="90" cy="92" r="56" />
        <ellipse cx="90" cy="92" rx="88" ry="20" fill="none" strokeWidth="9" transform="rotate(-12 90 92)" />
      </svg>
      <svg className="cast-silhouettes__toy cast-silhouettes__toy--bea" viewBox="0 0 120 150">
        <ellipse cx="60" cy="100" rx="52" ry="56" />
        <path d="M24 46 L36 10 L48 40 L60 0 L72 40 L84 10 L96 46 Z" />
      </svg>
    </div>
  );
}

export default CastSilhouettes;
