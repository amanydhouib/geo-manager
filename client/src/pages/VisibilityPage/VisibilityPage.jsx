import { useState, useEffect } from 'react';
import { getVisibility } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import EmptyState from '../../components/EmptyState/EmptyState';
import GroupBox from '../../components/GroupBox/GroupBox';
import ScoreTrendChart from '../../components/ScoreTrendChart/ScoreTrendChart';
import EngineBreakdown from '../../components/EngineBreakdown/EngineBreakdown';
import MetricTable from '../../components/MetricTable/MetricTable';
import './VisibilityPage.css';

// The TV: the score over time, then by engine, then every metric.
function VisibilityPage({ brand }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getVisibility(brand.id)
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

  if (loading) return <LoadingState label="Loading visibility" />;
  if (error) return <ErrorState message={error} onRetry={handleRetry} />;
  if (!data || data.trend.points.length === 0) {
    return <EmptyState title="No visibility data yet" message="Make a call in the phone booth. Every answer is stored and counts toward this score." />;
  }

  const last = data.trend.points[data.trend.points.length - 1];
  const gap = data.trend.leaderName && last.leader !== null ? last.leader - last.brand : null;
  const title = gap === null
    ? `Your visibility score is ${last.brand}/100`
    : gap > 0
      ? `${data.trend.leaderName} is ${gap} points ahead of you`
      : `You lead ${data.trend.leaderName} by ${-gap} points`;

  return (
    <div className="visibility-page">
      <GroupBox
        title={title}
        caption={`Visibility score, last ${data.trend.points.length} week${data.trend.points.length > 1 ? 's' : ''} with answers`}
      >
        <ScoreTrendChart points={data.trend.points} brandName={brand.shortName} leaderName={data.trend.leaderName} />
      </GroupBox>
      {data.engines.length > 0 && (
        <GroupBox title={`${data.engines[0].name} mentions you most`} caption="Visibility score by AI engine this week" flush>
          <EngineBreakdown engines={data.engines} />
        </GroupBox>
      )}
      <GroupBox title="Every metric this week" flush>
        <MetricTable kpis={data.kpis} />
      </GroupBox>
    </div>
  );
}

export default VisibilityPage;
