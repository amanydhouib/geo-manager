import './DeltaBadge.css';

// Week-over-week change as a small triangle and number.
// `trend` says whether the change is good ('up') or bad ('down'), independent of the sign.
function DeltaBadge({ value, unit = '', trend }) {
  const suffix = unit ? ` ${unit}` : '';
  if (value === null || value === undefined) {
    return <span className="delta-badge delta-badge--flat num" aria-label="No earlier week to compare">–</span>;
  }
  if (value === 0) {
    return <span className={`delta-badge delta-badge--flat num`}>– 0{suffix}</span>;
  }
  const isGood = trend ? trend === 'up' : value > 0;
  const arrow = value > 0 ? '▲' : '▼';
  const words = `${value > 0 ? 'up' : 'down'} ${Math.abs(value)}${suffix}`;
  return (
    <span
      className={`delta-badge num ${isGood ? 'delta-badge--good' : 'delta-badge--bad'}`}
      aria-label={words}
    >
      <span className="delta-badge__arrow" aria-hidden="true">{arrow}</span>
      {Math.abs(value)}
      {suffix}
    </span>
  );
}

export default DeltaBadge;
