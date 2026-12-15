// The top of the briefing: greeting, period, the manager's headline and summary, and how many
// answers it is based on. Used by BriefingPage.
import './ManagerSummary.css';

function ManagerSummary({ greeting, periodLabel, headline, summary, runs }) {
  return (
    <section className="manager-summary" aria-labelledby="manager-summary-headline">
      <p className="manager-summary__eyebrow">
        {greeting} · {periodLabel}
      </p>
      <h1 id="manager-summary-headline" className="manager-summary__headline">
        {headline}
      </h1>
      <p className="manager-summary__text">{summary}</p>
      <p className="manager-summary__meta num">Based on {runs.toLocaleString('en-US')} AI answers this week</p>
    </section>
  );
}

export default ManagerSummary;
