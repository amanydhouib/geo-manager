// Data access layer. Most functions read data.js today and become a fetch() to Express later;
// getRuns and askEngine (bottom of the file) already call the real Express API through the Vite /api proxy.
// Keep function names and return shapes identical to the REST endpoints in AGENTS.md §4.
import {
  app,
  currentUser,
  brand,
  engines,
  competitors,
  period,
  briefing,
  visibilityTrend,
  trendLeaderName,
  engineBreakdown,
  shareOfVoice,
  prompts,
  actions,
  siteFindings,
} from '../data/data';

const MOCK_DELAY_MS = 250;

function mock(value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(value)), MOCK_DELAY_MS);
  });
}

// GET /api/session
export function getSession() {
  return mock({
    app,
    user: currentUser,
    brand,
    openActionCount: actions.filter((a) => a.status !== 'done').length,
  });
}

// GET /api/brands/:id/briefing
export function getBriefing(brandId) {
  const engineName = (id) => engines.find((e) => e.id === id)?.name ?? id;
  return mock({
    brandId,
    period,
    greeting: briefing.greeting,
    headline: briefing.headline,
    summary: briefing.summary,
    kpis: briefing.kpis,
    alerts: briefing.alerts.map((a) => ({ ...a, engineName: a.engine ? engineName(a.engine) : null })),
    topActions: briefing.topActionIds.map((id) => actions.find((a) => a.id === id)),
    trend: { leaderName: trendLeaderName, points: visibilityTrend },
    engines: engineBreakdown.map((e) => ({ ...e, name: engineName(e.engineId) })),
    shareOfVoice,
    siteFindings,
  });
}

// GET /api/brands/:id/visibility
export function getVisibility(brandId) {
  const engineName = (id) => engines.find((e) => e.id === id)?.name ?? id;
  return mock({
    brandId,
    period,
    score: briefing.kpis.find((k) => k.id === 'visibility'),
    kpis: briefing.kpis,
    trend: { leaderName: trendLeaderName, points: visibilityTrend },
    engines: engineBreakdown.map((e) => ({ ...e, name: engineName(e.engineId) })),
  });
}

// GET /api/brands/:id/competitors
export function getCompetitors(brandId) {
  return mock({ brandId, period, competitors, shareOfVoice });
}

// GET /api/brands/:id/prompts
export function getPrompts() {
  return mock(prompts);
}

// GET /api/brands/:id/actions
export function getActions() {
  return mock(actions);
}

// PATCH /api/brands/:id/actions/:actionId
export function updateActionStatus(brandId, actionId, status) {
  const action = actions.find((a) => a.id === actionId);
  if (!action) return Promise.reject(new Error('Action not found'));
  action.status = status;
  return mock(action);
}

// ---------- Live engine runs (real Express API, not data.js) ----------

async function apiError(res) {
  try {
    const body = await res.json();
    return new Error(body.error?.message || `Request failed (${res.status})`);
  } catch {
    return new Error(`The server answered ${res.status}. Is the API running? (cd server && npm run dev)`);
  }
}

// GET /api/engines — which engines can take a call right now.
export async function getEngines() {
  let res;
  try {
    res = await fetch('/api/engines');
  } catch {
    throw new Error('Could not reach the API. Start it with: cd server && npm run dev');
  }
  if (!res.ok) throw await apiError(res);
  return res.json();
}

// GET /api/brands/:id/runs
export async function getRuns(brandId) {
  let res;
  try {
    res = await fetch(`/api/brands/${brandId}/runs`);
  } catch {
    throw new Error('Could not reach the API. Start it with: cd server && npm run dev');
  }
  if (!res.ok) throw await apiError(res);
  return res.json();
}

// POST /api/brands/:id/runs — asks an engine live and streams the answer.
// onEvent(type, data) receives 'start', 'delta', 'done' and 'error' as they arrive.
export async function askEngine(brandId, prompt, { engine, onEvent, signal }) {
  let res;
  try {
    res = await fetch(`/api/brands/${brandId}/runs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, engine }),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') return;
    throw new Error('Could not reach the API. Start it with: cd server && npm run dev');
  }
  if (!res.ok) throw await apiError(res);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    let split;
    while ((split = buffer.indexOf('\n\n')) !== -1) {
      const chunk = buffer.slice(0, split);
      buffer = buffer.slice(split + 2);
      const type = chunk.match(/^event: (.+)$/m)?.[1];
      const data = chunk.match(/^data: (.+)$/m)?.[1];
      if (type && data) onEvent(type, JSON.parse(data));
    }
  }
}
