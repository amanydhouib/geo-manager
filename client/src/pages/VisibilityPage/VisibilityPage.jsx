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
  if (!data || data.trend.points.length === 0) return <EmptyState title="No visibility data yet" message="Scores appear after the first week of engine runs." />;

  const last = data.trend.points[data.trend.points.length - 1];

  return (
    <div className="visibility-page">
      <GroupBox
        title={`Your score is climbing, but the gap to ${data.trend.leaderName} is still ${last.leader - last.smu} points`}
        caption="Visibility score, last 12 weeks"
      >
        <ScoreTrendChart points={data.trend.points} brandName={brand.shortName} leaderName={data.trend.leaderName} />
      </GroupBox>
      <GroupBox title={`${data.engines[0].name} mentions you most`} caption="Visibility score by AI engine this week" flush>
        <EngineBreakdown engines={data.engines} />
      </GroupBox>
      <GroupBox title="Every metric this week" flush>
        <MetricTable kpis={data.kpis} />
      </GroupBox>
    </div>
  );
}

export default VisibilityPage;
