import { useState, useEffect } from 'react';
import { getChecks, startCheck } from '../../services/api';
import './WeeklyCheck.css';

const POLL_MS = 3000;
const ENGINE_NAMES = { local: 'Local AI', gemini: 'Gemini', claude: 'Claude' };

// A date as "Mon 15 Dec, 07:00".
function when(iso) {
  return new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// The weekly check, in the phone booth: every tracked question asked to every available engine,
// a few times each, in the background (server/src/services/weeklyCheck.js). Runs by itself on
// Monday morning; "Ask the engines now" starts one by hand. While it runs, the card asks the
// server for progress every 3 seconds, and calls onFinished() so the page reloads its numbers.
function WeeklyCheck({ brandId, onFinished }) {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);
  const [starting, setStarting] = useState(false);
  const latest = info?.checks[0] || null;
  const isActive = latest?.status === 'queued' || latest?.status === 'running';

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getChecks(brandId)
      .then((res) => { if (active) setInfo(res); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [brandId]);

  // Poll only while a check is queued or running.
  useEffect(() => {
    if (!isActive) return undefined;
    const timer = setInterval(() => {
      getChecks(brandId)
        .then((res) => {
          setInfo(res);
          const now = res.checks[0];
          if (now && now.status !== 'queued' && now.status !== 'running') onFinished();
        })
        .catch(() => {});
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [brandId, isActive]); // eslint-disable-line react-hooks/exhaustive-deps

  function askNow() {
    setStarting(true);
    setError(null);
    startCheck(brandId)
      .then((check) => setInfo((cur) => ({ ...cur, checks: [check, ...(cur?.checks || [])] })))
      .catch((err) => setError(err.message))
      .finally(() => setStarting(false));
  }

  let status = 'No check yet. The first one asks every question below to each engine.';
  if (latest) {
    const engines = latest.engines.map((id) => ENGINE_NAMES[id] || id).join(', ');
    const done = latest.runsDone + latest.runsFailed;
    if (latest.status === 'queued') status = 'Waiting for the engines.';
    if (latest.status === 'running') status = `Asking ${engines}: ${done} of ${latest.runsPlanned} answers.`;
    if (latest.status === 'done') status = `Last check ${when(latest.finishedAt)}: ${latest.runsDone} answers from ${engines}${latest.emailed ? ', briefing emailed' : ''}.`;
    if (latest.status === 'failed') status = `Last check failed: ${latest.error}`;
  }
  const progress = isActive && latest.runsPlanned ? ((latest.runsDone + latest.runsFailed) / latest.runsPlanned) * 100 : null;

  return (
    <div className="weekly-check">
      <p className="weekly-check__status" role="status">{status}</p>
      {progress !== null && (
        <div className="weekly-check__bar" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      )}
      {info?.nextScheduled && !isActive && <p className="weekly-check__next">Next by itself: {when(info.nextScheduled)}.</p>}
      {error && <p className="weekly-check__error" role="alert">{error}</p>}
      <button className="weekly-check__button" type="button" onClick={askNow} disabled={starting || isActive}>
        {isActive ? 'Checking' : starting ? 'Starting' : 'Ask the engines now'}
      </button>
    </div>
  );
}

export default WeeklyCheck;
