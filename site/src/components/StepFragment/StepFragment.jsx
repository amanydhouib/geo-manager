import './StepFragment.css';

const STATUS = { done: 'Done', doing: 'Doing', todo: 'To do' };

// A small piece of the real app inside a card: a memo, score bars, a ranking or a task list.
function StepFragment({ fragment }) {
  if (fragment.kind === 'memo') {
    return (
      <div className="step-fragment step-fragment--memo">
        <p className="step-fragment__label">Monday memo</p>
        {fragment.lines.map((line) => <p key={line} className="step-fragment__memo-line">{line}</p>)}
      </div>
    );
  }
  if (fragment.kind === 'bars') {
    return (
      <ul className="step-fragment step-fragment--bars">
        {fragment.rows.map((r) => (
          <li key={r.id}>
            <span>{r.label}</span>
            <span className="step-fragment__track"><span style={{ width: `${r.value}%` }} /></span>
            <span className="num">{r.value}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (fragment.kind === 'rank') {
    return (
      <ol className="step-fragment step-fragment--rank">
        {fragment.rows.map((r) => (
          <li key={r.id} className={r.label === 'You' ? 'step-fragment__you' : undefined}>
            <span>{r.label}</span>
            <span className="num">{r.value}</span>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul className="step-fragment step-fragment--tasks">
      {fragment.rows.map((r) => (
        <li key={r.id} className={`step-fragment__task--${r.status}`}>
          <span className="step-fragment__check" aria-hidden="true" />
          <span>{r.label}</span>
          <span className="step-fragment__status">{STATUS[r.status]}</span>
        </li>
      ))}
    </ul>
  );
}

export default StepFragment;
