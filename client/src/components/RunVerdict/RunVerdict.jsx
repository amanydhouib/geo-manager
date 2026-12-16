import RunCitations from '../RunCitations/RunCitations';
import './RunVerdict.css';

// The result of one call: mentioned or not, position, recommended, who else was named, and
// (for an engine that searched the web) the pages it used.
function RunVerdict({ analysis, run, brandName }) {
  const others = analysis.mentions.filter((m) => m.name !== brandName);
  const tone = analysis.mentioned ? (analysis.position === 1 ? 'win' : 'ok') : 'miss';
  const headline = analysis.mentioned
    ? `${brandName} mentioned · #${analysis.position} of ${analysis.mentions.length}`
    : `${brandName} not mentioned`;

  return (
    <section className={`run-verdict run-verdict--${tone}`} aria-label="Call result">
      <p className="run-verdict__headline">{headline}</p>
      <ul className="run-verdict__facts">
        <li>{analysis.recommended ? 'Recommended in a list or in bold' : analysis.mentioned ? 'Named, not recommended' : 'No recommendation'}</li>
        <li>{others.length ? `Also named: ${others.map((m) => m.name).join(', ')}` : 'No tracked competitor named'}</li>
        <li className="num">{(run.durationMs / 1000).toFixed(1)} s · {run.model}{run.status !== 'complete' ? ` · ${run.status}` : ''}</li>
      </ul>
      <RunCitations citations={run.citations} />
    </section>
  );
}

export default RunVerdict;
