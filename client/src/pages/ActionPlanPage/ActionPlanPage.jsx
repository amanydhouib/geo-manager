import { useState, useEffect } from 'react';
import { getActions, updateActionStatus } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import EmptyState from '../../components/EmptyState/EmptyState';
import GroupBox from '../../components/GroupBox/GroupBox';
import ActionList from '../../components/ActionList/ActionList';
import ActionDetail from '../../components/ActionDetail/ActionDetail';
import './ActionPlanPage.css';

const ORDER = { in_progress: 0, todo: 1, done: 2 };

// The whiteboard: every task, open ones first, with the selected one in a reading pane.
function ActionPlanPage({ brand, onActionChanged }) {
  const [actions, setActions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getActions(brand.id)
      .then((res) => { if (active) setActions(res); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [brand.id, reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  function handleStatusChange(actionId, status) {
    setUpdatingId(actionId);
    updateActionStatus(brand.id, actionId, status)
      .then((updated) => {
        setActions((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        onActionChanged(updated);
      })
      .catch((err) => setError(err.message))
      .finally(() => setUpdatingId(null));
  }

  if (loading) return <LoadingState label="Loading the action plan" />;
  if (error) return <ErrorState message={error} onRetry={handleRetry} />;
  if (!actions || actions.length === 0) return <EmptyState title="No tasks yet" message="Tasks appear after the first weekly briefing." />;

  const sorted = [...actions].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const selected = sorted.find((a) => a.id === selectedId) || sorted[0];
  const open = actions.filter((a) => a.status !== 'done').length;

  return (
    <div className="action-plan-page">
      <GroupBox title={`${open} of ${actions.length} tasks still open`} caption="In progress first, then by due date. Pick one to read it." flush>
        <ActionList actions={sorted} selectedId={selected.id} onSelect={setSelectedId} />
      </GroupBox>
      <GroupBox title="Selected task" flush>
        <ActionDetail action={selected} isUpdating={updatingId === selected.id} onStatusChange={handleStatusChange} />
      </GroupBox>
    </div>
  );
}

export default ActionPlanPage;
