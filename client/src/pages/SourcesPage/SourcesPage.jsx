import { useState, useEffect } from 'react';
import { getSources } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import EmptyState from '../../components/EmptyState/EmptyState';
import GroupBox from '../../components/GroupBox/GroupBox';
import SourceTable from '../../components/SourceTable/SourceTable';
import './SourcesPage.css';

// The pegboard: which sites the engines rely on, and where you are missing.
function SourcesPage({ brand, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getSources(brand.id)
      .then((res) => { if (active) setData(res); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [brand.id, reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  if (loading) return <LoadingState label="Reading the sources" />;
  if (error) return <ErrorState message={error} onRetry={handleRetry} />;
  if (!data || data.runs === 0) {
    return (
      <div className="sources-page">
        <EmptyState title="No answers to read yet" message="Make a call in the phone booth. I list every site the engines name or link." />
        {onNavigate && <button type="button" className="sources-page__go" onClick={() => onNavigate('prompts')}>Go to the phone booth</button>}
      </div>
    );
  }

  const answers = `${data.runs} answer${data.runs > 1 ? 's' : ''}`;
  if (data.sources.length === 0) {
    return (
      <div className="sources-page">
        <EmptyState
          title="The engines named no sources"
          message={`${data.runs === 1 ? 'The 1 answer' : `None of the ${answers}`} in the last ${data.windowDays} days ${data.runs === 1 ? 'did not link or name' : 'linked or named'} a website. Ask more questions, or try a different engine.`}
        />
      </div>
    );
  }

  const gap = data.gaps[0];
  const own = data.ownSite;
  const title = gap
    ? `${gap.domain} shapes answers that leave you out`
    : `${data.sources[0].domain} is the site engines rely on most`;

  return (
    <div className="sources-page">
      <p className="sources-page__own">
        {own.runs
          ? `Your site ${own.domain} appears in ${own.share}% of answers.`
          : `Your site ${own.domain} is not named in any answer yet.`}
        {' '}Based on {answers} in the last {data.windowDays} days; {data.runsWithSources} named at least one site.
      </p>
      {data.gaps.length > 0 && (
        <GroupBox title={title} caption="Get listed or mentioned on these first: they appear when you don't">
          <ol className="sources-page__gaps">
            {data.gaps.map((g) => (
              <li key={g.domain}>
                <span className="sources-page__gap-domain">{g.domain}</span>
                <span className="sources-page__gap-count num">{g.withoutBrand} answer{g.withoutBrand > 1 ? 's' : ''} without you</span>
              </li>
            ))}
          </ol>
        </GroupBox>
      )}
      <GroupBox title="Every site the engines named" caption={`Share of ${answers} in the last ${data.windowDays} days`} flush>
        <SourceTable sources={data.sources} />
      </GroupBox>
    </div>
  );
}

export default SourcesPage;
