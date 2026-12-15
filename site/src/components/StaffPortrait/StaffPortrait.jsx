import './StaffPortrait.css';

// Ink "engraving" of a cast member: outline, cross-hatched shading, eyes. One per id.
const BODIES = {
  maestro: <><rect x="34" y="30" width="52" height="96" rx="26" /><path d="M60 70 l-6 22 l6 10 l6 -10 z" className="staff-portrait__solid" /></>,
  pip: <><circle cx="60" cy="80" r="36" /><line x1="60" y1="44" x2="60" y2="24" /><circle cx="60" cy="20" r="6" className="staff-portrait__solid" /></>,
  zuzu: <><ellipse cx="60" cy="86" rx="40" ry="34" /><rect x="26" y="48" width="68" height="7" rx="3" className="staff-portrait__solid" /><rect x="40" y="26" width="40" height="24" rx="5" className="staff-portrait__solid" /></>,
  orbit: <><circle cx="60" cy="80" r="32" /><ellipse cx="60" cy="80" rx="52" ry="12" fill="none" transform="rotate(-14 60 80)" /></>,
  bea: <><ellipse cx="60" cy="84" rx="34" ry="36" /><path d="M38 50 L44 28 L52 44 L60 22 L68 44 L76 28 L82 50 Z" className="staff-portrait__solid" /></>,
};

// One portrait as SVG; the cross-hatching pattern id is unique per member.
function StaffPortrait({ id }) {
  const hatch = `hatch-${id}`;
  return (
    <svg className="staff-portrait" viewBox="0 0 120 140" aria-hidden="true">
      <defs>
        <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="5" className="staff-portrait__hatch" />
        </pattern>
      </defs>
      <ellipse cx="60" cy="72" rx="56" ry="66" className="staff-portrait__frame" />
      <g className="staff-portrait__body" fill={`url(#${hatch})`}>{BODIES[id]}</g>
      <circle cx="51" cy="78" r="6" className="staff-portrait__eye" />
      <circle cx="69" cy="78" r="6" className="staff-portrait__eye" />
      <circle cx="52" cy="79" r="2.4" className="staff-portrait__solid" />
      <circle cx="70" cy="79" r="2.4" className="staff-portrait__solid" />
    </svg>
  );
}

export default StaffPortrait;
