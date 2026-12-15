// Panel of the table (Weekly briefing). Data: GET /api/brands/:id/briefing (server/src/services/insights.js).
import { useState, useEffect } from 'react';
import { getBriefing, updateActionStatus } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import EmptyState from '../../components/EmptyState/EmptyState';
import ManagerSummary from '../../components/ManagerSummary/ManagerSummary';
import NextAction from '../../components/NextAction/NextAction';
import GroupBox from '../../components/GroupBox/GroupBox';
import MetricTable from '../../components/MetricTable/MetricTable';
import AlertItem from '../../components/AlertItem/AlertItem';
import SiteFindings from '../../components/SiteFindings/SiteFindings';
import './BriefingPage.css';

const NEXT_STATUS = { todo: 'in_progress', in_progress: 'done' };

// The memo on the table: the manager's note, the one next step, the numbers, what changed.
function BriefingPage({ brand, onNavigate, onActionChanged }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [updatingId, setUpdatingId] = useState(null);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getBriefing(brand.id)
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

  function advance(action) {
    setUpdatingId(action.id);
    updateActionStatus(brand.id, action.id, NEXT_STATUS[action.status])
      .then((updated) => {
        setData((prev) => ({ ...prev, topActions: prev.topActions.map((a) => (a.id === updated.id ? updated : a)) }));
        onActionChanged(updated);
      })
      .catch((err) => setError(err.message))
      .finally(() => setUpdatingId(null));
  }

  if (loading) return <LoadingState label="Preparing your briefing" />;
  if (error) return <ErrorState message={error} onRetry={handleRetry} />;
  if (!data) return <EmptyState title="No briefing yet" message="Your first briefing appears after one week of tracking." />;

  const nextAction = data.topActions.find((a) => a.status !== 'done') || null;
  const openCount = data.topActions.filter((a) => a.status !== 'done').length;
  const failing = data.siteFindings.filter((f) => f.status !== 'pass').length;
  const hasFindings = data.siteFindings.length > 0;

  return (
    <div className="briefing-page">
      <ManagerSummary
        greeting={data.greeting}
        periodLabel={data.period.label}
        headline={data.headline}
        summary={data.summary}
        runs={data.period.runsThisWeek}
      />
      <NextAction
        action={nextAction}
        openCount={openCount}
        isUpdating={nextAction && updatingId === nextAction.id}
        onAdvance={() => advance(nextAction)}
        onShowAll={() => onNavigate('actions')}
      />
      <GroupBox title="This week in numbers" flush>
        <MetricTable kpis={data.kpis} />
      </GroupBox>
      {data.alerts.length > 0 && (
        <GroupBox title="Needs your attention" caption={`${data.alerts.length} thing${data.alerts.length > 1 ? 's' : ''} to look at`} flush>
          <ul className="briefing-page__list">
            {data.alerts.map((alert) => <AlertItem key={alert.id} alert={alert} />)}
          </ul>
        </GroupBox>
      )}
      {hasFindings && (
        <GroupBox
          title={`${failing} issues on ${brand.domain} affect AI crawlers`}
          caption="Checked on the live site"
          aside={`Checked ${data.siteFindings[0].checkedAt}`}
          flush
        >
          <SiteFindings findings={data.siteFindings} />
        </GroupBox>
      )}
    </div>
  );
}

export default BriefingPage;
