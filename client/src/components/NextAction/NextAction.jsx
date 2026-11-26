import Icon from '../Icon/Icon';
import './NextAction.css';

// The manager's one next step, styled like a classic alert box: icon, bold message,
// reason, and a pulsing default button. The most prominent element on the Briefing.
function NextAction({ action, openCount, isUpdating, onAdvance, onShowAll }) {
  if (!action) {
    return (
      <section className="next-action next-action--clear" aria-label="Next action">
        <span className="next-action__icon"><Icon name="check" size={28} /></span>
        <div className="next-action__body">
          <h2 className="next-action__title">All three tasks for this week are done.</h2>
          <p className="next-action__why">Next week’s briefing will show what they changed.</p>
        </div>
      </section>
    );
  }

  const isStarted = action.status === 'in_progress';

  return (
    <section className="next-action" aria-labelledby="next-action-title">
      <span className="next-action__icon"><Icon name="actions" size={28} /></span>
      <div className="next-action__body">
        <p className="next-action__eyebrow">Do this next · {openCount} of 3 open</p>
        <h2 id="next-action-title" className="next-action__title">{action.title}</h2>
        <p className="next-action__why">{action.why}</p>
        <div className="next-action__buttons">
          <button className="pill-button pill-button--secondary" onClick={onShowAll}>
            See all tasks
          </button>
          <button className="pill-button next-action__default" onClick={onAdvance} disabled={isUpdating}>
            {isStarted ? 'Mark as done' : 'Start task'}
          </button>
        </div>
      </div>
    </section>
  );
}

export default NextAction;
