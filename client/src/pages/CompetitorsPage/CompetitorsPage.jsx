import { useState, useEffect } from 'react';
import { getCompetitors } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import EmptyState from '../../components/EmptyState/EmptyState';
import GroupBox from '../../components/GroupBox/GroupBox';
import CompetitorTable from '../../components/CompetitorTable/CompetitorTable';
import CompetitorManager from '../../components/CompetitorManager/CompetitorManager';
import './CompetitorsPage.css';

// The lounge posters: who wins the AI answers, and who is gaining.
function CompetitorsPage({ brand }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getCompetitors(brand.id)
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

  if (loading) return <LoadingState label="Loading competitors" />;
  if (error) return <ErrorState message={error} onRetry={handleRetry} />;
  if (!data) return <EmptyState title="No competitors tracked" message="Add the businesses customers compare you with." />;

  const rank = data.shareOfVoice.findIndex((r) => r.isBrand) + 1;
  const gainer = data.shareOfVoice.filter((r) => r.delta !== null && r.delta > 0).sort((a, b) => b.delta - a.delta)[0];

  return (
    <div className="competitors-page">
      {data.shareOfVoice.length > 0 ? (
        <GroupBox title={rank ? `You rank #${rank} in share of voice` : 'You are not named yet'} caption="Share of all tracked-brand mentions this week" flush>
          <CompetitorTable rows={data.shareOfVoice} />
        </GroupBox>
      ) : (
        <EmptyState title="No answers to compare yet" message="Call an engine from the phone booth. Share of voice appears once answers name any tracked business." />
      )}
      {gainer && (
        <p className="competitors-page__note">
          {gainer.name} gained the most this week (+{gainer.delta} pts). Watch the prompts where it overtook you.
        </p>
      )}
      <GroupBox title="Who you are compared with" caption="Every answer is checked for these names" flush>
        <CompetitorManager
          brandId={brand.id}
          competitors={data.competitors}
          onChange={(competitors) => setData((d) => ({ ...d, competitors }))}
        />
      </GroupBox>
    </div>
  );
}

export default CompetitorsPage;
