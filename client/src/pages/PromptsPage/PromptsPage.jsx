import { useState, useEffect } from 'react';
import { getPrompts, getRuns, getEngines, askEngine } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import EmptyState from '../../components/EmptyState/EmptyState';
import GroupBox from '../../components/GroupBox/GroupBox';
import BoothDialer from '../../components/BoothDialer/BoothDialer';
import LiveAnswer from '../../components/LiveAnswer/LiveAnswer';
import RunVerdict from '../../components/RunVerdict/RunVerdict';
import RunHistory from '../../components/RunHistory/RunHistory';
import PromptTable from '../../components/PromptTable/PromptTable';
import PromptAdder from '../../components/PromptAdder/PromptAdder';
import WeeklyCheck from '../../components/WeeklyCheck/WeeklyCheck';
import './PromptsPage.css';

const IDLE = { status: 'idle', text: '', brands: [], engine: '', model: '', analysis: null, run: null, error: null, controller: null };

// The phone booth: call an AI engine live, watch the answer arrive, see if the brand was named.
// Below the call: the weekly check (every question to every engine), the call history and
// the tracked prompts. All data comes from the API through services/api.js.
function PromptsPage({ brand, onBoothUpdate = () => {}, onRunComplete = () => {} }) {
  const [prompts, setPrompts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [runs, setRuns] = useState([]);
  const [runsError, setRunsError] = useState(null);
  const [draft, setDraft] = useState('');
  const [call, setCall] = useState(IDLE);
  const [engines, setEngines] = useState([]);
  const [engineId, setEngineId] = useState(null);
  const [reload, setReload] = useState(0); // bumped when a weekly check finishes

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getPrompts(brand.id)
      .then((res) => { if (active) setPrompts(res); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    getRuns(brand.id)
      .then((res) => { if (active) setRuns(res); })
      .catch((err) => { if (active) setRunsError(err.message); });
    getEngines()
      .then((list) => {
        if (!active) return;
        setEngines(list);
        const pick = list.find((e) => e.isDefault && e.available) || list.find((e) => e.available);
        setEngineId(pick ? pick.id : list[0]?.id ?? null);
      })
      .catch(() => { if (active) setEngines([]); });
    return () => { active = false; };
  }, [brand.id]);

  // After a weekly check: fresh history and per-prompt numbers (the first load is above).
  useEffect(() => {
    if (!reload) return undefined;
    let active = true;
    getPrompts(brand.id).then((res) => { if (active) setPrompts(res); }).catch(() => {});
    getRuns(brand.id).then((res) => { if (active) { setRuns(res); setRunsError(null); } }).catch(() => {});
    return () => { active = false; };
  }, [reload, brand.id]);

  // Mirror the call onto the booth's screen in the 3D room.
  useEffect(() => {
    onBoothUpdate({ prompt: draft, text: call.text, status: call.status, analysis: call.analysis });
  }, [call.text, call.status, call.analysis]); // eslint-disable-line react-hooks/exhaustive-deps

  function startCall(question) {
    const controller = new AbortController();
    setCall({ ...IDLE, status: 'ringing', controller });
    askEngine(brand.id, question, {
      engine: engineId,
      signal: controller.signal,
      onEvent: (type, data) => {
        if (type === 'start') setCall((c) => ({ ...c, status: 'streaming', brands: data.brands, engine: data.engine, model: data.model }));
        if (type === 'delta') setCall((c) => ({ ...c, text: c.text + data.text }));
        if (type === 'error') setCall((c) => ({ ...c, status: 'error', error: data.error.message }));
        if (type === 'done') {
          setCall((c) => ({ ...c, status: 'done', analysis: data.analysis, run: data.run }));
          setRuns((r) => [data.run, ...r]);
          setRunsError(null);
          onRunComplete(data.analysis);
        }
      },
    }).catch((err) => setCall((c) => ({ ...c, status: 'error', error: err.message })));
  }

  function hangUp() {
    if (call.controller) call.controller.abort();
    setCall((c) => ({ ...c, status: c.text ? 'done' : 'idle', controller: null }));
  }

  if (loading) return <LoadingState label="Loading the booth" />;
  if (error) return <ErrorState message={error} />;
  const list = prompts || [];
  // Not-yet-asked prompts first (they need a call), then the weakest.
  const sorted = [...list].sort((a, b) => (a.mentionRate ?? -1) - (b.mentionRate ?? -1));
  const asked = list.filter((p) => p.mentionRate !== null);
  const weak = asked.filter((p) => p.mentionRate < 30).length;
  const tableTitle = !list.length
    ? 'No prompts tracked yet'
    : !asked.length
      ? 'Ask each prompt once to see where you stand'
      : `${weak} of ${asked.length} asked prompts mention ${brand.shortName} in under 30% of answers`;
  const isBusy = call.status === 'ringing' || call.status === 'streaming';

  return (
    <div className="prompts-page">
      <BoothDialer
        value={draft}
        suggestions={sorted.slice(0, 5)}
        engines={engines}
        engineId={engineId}
        isBusy={isBusy}
        onChange={setDraft}
        onEngineChange={setEngineId}
        onCall={startCall}
        onHangUp={hangUp}
      />
      {call.status === 'error' && <ErrorState message={call.error} />}
      {call.status !== 'idle' && call.status !== 'error' && (
        <LiveAnswer engine={call.engine || 'Calling'} model={call.model} text={call.text} brands={call.brands} isStreaming={isBusy} />
      )}
      {call.analysis && <RunVerdict analysis={call.analysis} run={call.run} brandName={brand.shortName} />}

      <GroupBox title="Weekly check" caption="Every Monday morning, each question below goes to each engine, several times">
        <WeeklyCheck brandId={brand.id} onFinished={() => setReload((n) => n + 1)} />
      </GroupBox>

      <GroupBox title="Recent calls" caption="Every call is stored as a run" flush>
        {runsError && <p className="prompts-page__note">{runsError}</p>}
        {!runsError && runs.length === 0 && <p className="prompts-page__note">No calls yet. Ask the first question above.</p>}
        {runs.length > 0 && <RunHistory runs={runs} />}
      </GroupBox>

      <GroupBox title={tableTitle} caption="Tracked prompts, from your stored calls" flush>
        {list.length > 0 ? <PromptTable prompts={sorted} /> : <EmptyState title="No prompts yet" message="Add the questions your customers ask AI engines." />}
        <PromptAdder brandId={brand.id} onAdded={(p) => setPrompts((cur) => [...(cur || []), p])} />
      </GroupBox>
    </div>
  );
}

export default PromptsPage;
