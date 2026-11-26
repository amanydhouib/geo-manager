import { useState, useEffect } from 'react';
import { getCompetitors } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import EmptyState from '../../components/EmptyState/EmptyState';
import GroupBox from '../../components/GroupBox/GroupBox';
import CompetitorTable from '../../components/CompetitorTable/CompetitorTable';
import './CompetitorsPage.css';

// The lounge posters: who wins the AI answers, and who is gaining.
function CompetitorsPage({ brand }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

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
  if (!data || data.shareOfVoice.length === 0) return <EmptyState title="No competitors tracked" message="Add competitors in Settings to compare share of voice." />;

  const rank = data.shareOfVoice.findIndex((r) => r.isBrand) + 1;
  const gainer = [...data.shareOfVoice].sort((a, b) => b.delta - a.delta)[0];

  return (
    <div className="competitors-page">
      <GroupBox title={`You rank #${rank} in share of voice`} caption="Share of all tracked-brand mentions this week" flush>
        <CompetitorTable rows={data.shareOfVoice} />
      </GroupBox>
      <p className="competitors-page__note">
        {gainer.name} gained the most this week ({gainer.delta > 0 ? '+' : ''}{gainer.delta} pts). Watch the prompts where it overtook you.
      </p>
    </div>
  );
}

export default CompetitorsPage;
