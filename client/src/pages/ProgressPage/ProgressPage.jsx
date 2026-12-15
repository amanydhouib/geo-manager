import { useState, useEffect } from 'react';
import { getProgress } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import EmptyState from '../../components/EmptyState/EmptyState';
import GroupBox from '../../components/GroupBox/GroupBox';
import ProgressChart from '../../components/ProgressChart/ProgressChart';
import ActionImpactTable from '../../components/ActionImpactTable/ActionImpactTable';
import './ProgressPage.css';

// The calendar: tasks finished next to the visibility score, and what each finished task changed.
function ProgressPage({ brand, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getProgress(brand.id)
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

  if (loading) return <LoadingState label="Loading progress" />;
  if (error) return <ErrorState message={error} onRetry={handleRetry} />;
  if (!data || data.counts.total === 0) {
    return <EmptyState title="No tasks yet" message="Tasks appear on the whiteboard as I read your answers." />;
  }

  const { counts } = data;
  const measured = data.completed.filter((a) => a.change !== null);
  const best = [...measured].sort((a, b) => b.change - a.change)[0];
  const title = counts.done === 0
    ? 'Nothing finished yet'
    : best && best.change > 0
      ? `“${best.title}” moved your score up ${best.change} points`
      : `${counts.done} task${counts.done > 1 ? 's' : ''} done, no measured lift yet`;

  return (
    <div className="progress-page">
      <ul className="progress-page__counts">
        <li><span className="num">{counts.done}</span> done</li>
        <li><span className="num">{counts.inProgress}</span> in progress</li>
        <li><span className="num">{counts.todo}</span> to do</li>
      </ul>
      <GroupBox title={title} caption="Tasks finished each week, and the visibility score that week">
        <ProgressChart weeks={data.weeks} />
      </GroupBox>
      {data.completed.length > 0 ? (
        <GroupBox title="Before and after each task" caption="Visibility score in the 14 days before and after it was done" flush>
          <ActionImpactTable actions={data.completed} />
        </GroupBox>
      ) : (
        <div className="progress-page__empty">
          <EmptyState title="Finish a task to see its effect" message="I compare the score in the two weeks before and after each task." />
          {onNavigate && <button type="button" className="progress-page__go" onClick={() => onNavigate('actions')}>Open the action plan</button>}
        </div>
      )}
    </div>
  );
}

export default ProgressPage;
