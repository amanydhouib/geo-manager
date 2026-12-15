// Data access layer: every function calls the Express API (through the Vite /api proxy).
// The session lives in an httpOnly cookie the browser sends by itself; this file never sees it.
// Function names and shapes match the REST endpoints in AGENTS.md §4.

const OFFLINE = 'Could not reach the server. Start everything with: npm --prefix site run dev';

// Turns an error response into an Error with the server's message and code ({ error: { code, message } }).
async function apiError(res) {
  let message = `The server answered ${res.status}.`;
  let code = 'http_error';
  try {
    const body = await res.json();
    message = body.error?.message || message;
    code = body.error?.code || code;
  } catch {
    // not JSON: keep the generic message
  }
  const err = new Error(message);
  err.status = res.status;
  err.code = code;
  return err;
}

// The one place that calls fetch: sends JSON, throws a readable Error when it fails, returns the JSON.
async function request(method, path, body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(OFFLINE);
  }
  if (!res.ok) throw await apiError(res);
  return res.status === 204 ? null : res.json();
}

const enc = encodeURIComponent;

// ---------- Account ----------

// GET /api/session -> the user and their businesses, or null when signed out.
export async function getSession() {
  const session = await request('GET', '/session');
  return session.user ? session : null;
}
// remember: true keeps you signed in for 30 days (renewed while you use it) until you sign out;
// false signs you out when the browser closes.
export const signUp = (name, email, password, remember) => request('POST', '/auth/signup', { name, email, password, remember });
export const signIn = (email, password, remember) => request('POST', '/auth/login', { email, password, remember });
export const signOut = () => request('POST', '/auth/logout');
// Demo: "Skip for now" on sign-up. A guest keeps its offices by adding an email and password.
export const startGuest = () => request('POST', '/auth/guest', {});
export const claimGuest = (name, email, password) => request('POST', '/auth/claim', { name, email, password });

// ---------- Businesses ----------

export const createBrand = (fields) => request('POST', '/brands', fields);
// The SMU sample office: eight weeks of made-up answers, labelled as sample data, for demos.
export const createSampleBrand = () => request('POST', '/brands/sample', {});
// Team: owners can add people by email (an invite if they have no account yet) and remove them.
export const getBrand = (brandId) => request('GET', `/brands/${enc(brandId)}`);
export const verifyBrand = (brandId) => request('POST', `/brands/${enc(brandId)}/verify`);
export const getMembers = (brandId) => request('GET', `/brands/${enc(brandId)}/members`);
export const addMember = (brandId, email, role = 'member') => request('POST', `/brands/${enc(brandId)}/members`, { email, role });
export const removeMember = (brandId, userId) => request('DELETE', `/brands/${enc(brandId)}/members/${enc(userId)}`);
export const cancelInvite = (brandId, inviteId) => request('DELETE', `/brands/${enc(brandId)}/invites/${enc(inviteId)}`);

// ---------- One business's office ----------

// One function per station; the server checks you are a member of brandId on each call.
export const getBriefing = (brandId) => request('GET', `/brands/${enc(brandId)}/briefing`);
export const getVisibility = (brandId) => request('GET', `/brands/${enc(brandId)}/visibility`);
export const getCompetitors = (brandId) => request('GET', `/brands/${enc(brandId)}/competitors`);
export const addCompetitor = (brandId, name) => request('POST', `/brands/${enc(brandId)}/competitors`, { name });
export const removeCompetitor = (brandId, id) => request('DELETE', `/brands/${enc(brandId)}/competitors/${enc(id)}`);
export const getPrompts = (brandId) => request('GET', `/brands/${enc(brandId)}/prompts`);
export const addPrompt = (brandId, text, language = 'en') => request('POST', `/brands/${enc(brandId)}/prompts`, { text, language });
export const removePrompt = (brandId, id) => request('DELETE', `/brands/${enc(brandId)}/prompts/${enc(id)}`);
export const getActions = (brandId) => request('GET', `/brands/${enc(brandId)}/actions`);
export const getSources = (brandId) => request('GET', `/brands/${enc(brandId)}/sources`);
export const getProgress = (brandId) => request('GET', `/brands/${enc(brandId)}/progress`);
export const updateActionStatus = (brandId, actionId, status) =>
  request('PATCH', `/brands/${enc(brandId)}/actions/${enc(actionId)}`, { status });

// ---------- Live engine runs ----------

// GET /api/engines — which engines can take a call right now.
export const getEngines = () => request('GET', '/engines');

// GET /api/brands/:id/runs
export const getRuns = (brandId) => request('GET', `/brands/${enc(brandId)}/runs`);

// GET /api/brands/:id/checks -> { checks, runsPerPrompt, nextScheduled }
export const getChecks = (brandId) => request('GET', `/brands/${enc(brandId)}/checks`);

// POST /api/brands/:id/checks -> 202: every tracked question goes to every engine, in the background.
export const startCheck = (brandId) => request('POST', `/brands/${enc(brandId)}/checks`, {});

// POST /api/brands/:id/runs — asks an engine live and streams the answer.
// onEvent(type, data) receives 'start', 'delta', 'done' and 'error' as they arrive.
export async function askEngine(brandId, prompt, { engine, onEvent, signal }) {
  let res;
  try {
    res = await fetch(`/api/brands/${enc(brandId)}/runs`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, engine }),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') return;
    throw new Error(OFFLINE);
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
