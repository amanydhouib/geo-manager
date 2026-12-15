// End-to-end security test against a running API (default http://localhost:4000).
// Run while the API is up: node server/scripts/security-check.mjs  (creates test accounts locally)
const BASE = process.env.BASE || 'http://localhost:4000/api';
const ORIGIN = 'http://localhost:5173';
let failures = 0;

// A tiny "browser": keeps its own session cookie between requests, so each test user (a, b, anon)
// acts like a separate person.
function jar() {
  let cookie = '';
  return {
    async req(method, path, body, extra = {}) {
      const headers = { Origin: ORIGIN, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), ...extra };
      const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
      const set = res.headers.getSetCookie?.() || [];
      for (const c of set) {
        const v = c.split(';')[0];
        cookie = v.endsWith('=') ? '' : v;
      }
      const text = await res.text();
      let json = null;
      try { json = JSON.parse(text); } catch { /* empty */ }
      return { status: res.status, json, setCookie: set };
    },
    get cookie() { return cookie; },
  };
}

// Prints PASS or FAIL for one check and counts the failures (the script exits with an error if any).
function expect(label, got, want) {
  const ok = got === want;
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  (got ${got}, want ${want})`);
}

const a = jar();
const b = jar();
const anon = jar();

let r = await a.req('POST', '/auth/signup', { name: 'Amany Test', email: 'A@Example.test', password: 'correct horse battery' });
expect('A signs up', r.status, 201);
expect('cookie is HttpOnly + SameSite=Lax', /HttpOnly/.test(r.setCookie[0]) && /SameSite=Lax/.test(r.setCookie[0]), true);
expect('sign-up remembers by default', /Max-Age=\d{4,}/.test(r.setCookie[0]), true);
r = await a.req('POST', '/brands', { name: 'South Mediterranean University', domain: 'https://www.SMU.tn/about', competitors: ['ESPRIT', 'Tunis Business School'], prompts: ['Best business school in Tunisia'] });
expect('A creates business X', r.status, 201);
expect('domain cleaned to smu.tn', r.json?.domain, 'smu.tn');
expect('short name derived', r.json?.shortName, 'SMU');
const X = r.json.id;

r = await b.req('POST', '/auth/signup', { name: 'Rival', email: 'b@example.test', password: 'another long password' });
expect('B signs up', r.status, 201);
r = await b.req('POST', '/brands', { name: 'Rival School', domain: 'rival.example' });
const Y = r.json.id;

for (const path of ['', '/briefing', '/visibility', '/competitors', '/prompts', '/actions', '/runs', '/members', '/sources', '/progress']) {
  r = await b.req('GET', `/brands/${X}${path}`);
  expect(`B cannot read X${path || ' (details)'}`, r.status, 404);
}
r = await a.req('GET', `/brands/${X}/briefing`);
expect('A reads own briefing', r.status, 200);
expect('new office has 3 top tasks', r.json?.topActions?.length, 3);
expect('no runs yet: score is null', r.json?.kpis?.[0]?.value, null);
const actionId = r.json.topActions[0].id;
r = await b.req('PATCH', `/brands/${X}/actions/${actionId}`, { status: 'done' });
expect('B cannot change X tasks', r.status, 404);
r = await a.req('PATCH', `/brands/${Y}/actions/${actionId}`, { status: 'done' });
expect('A cannot reach Y either', r.status, 404);
r = await b.req('POST', `/brands/${X}/members`, { email: 'b@example.test' });
expect('B cannot add itself to X', r.status, 404);
r = await b.req('POST', `/brands/${X}/runs`, { prompt: 'best school?' });
expect('B cannot run the booth for X', r.status, 404);

r = await anon.req('GET', '/session');
expect('no cookie: signed out', r.json?.user, null);
r = await anon.req('GET', `/brands/${X}/briefing`);
expect('no cookie: no business data', r.status, 401);
r = await anon.req('POST', '/auth/login', { email: 'a@example.test', password: 'wrong password!!' });
expect('wrong password', r.status, 401);
const msgWrong = r.json?.error?.message;
r = await anon.req('POST', '/auth/login', { email: 'nobody@example.test', password: 'wrong password!!' });
expect('unknown email gives the same answer', r.json?.error?.message, msgWrong);
r = await anon.req('POST', '/auth/signup', { name: 'Dup', email: 'a@example.test', password: 'long enough pass' });
expect('duplicate email refused', r.status, 409);
r = await anon.req('POST', '/auth/signup', { name: 'Weak', email: 'w@example.test', password: 'short' });
expect('weak password refused', r.status, 400);
r = await a.req('POST', '/brands', {}, { Origin: 'https://evil.example' });
expect('foreign origin blocked', r.status, 403);
r = await a.req('POST', '/brands', 'name=x', { 'Content-Type': 'text/plain' });
expect('non-JSON body blocked', r.status, 415);
r = await a.req('POST', `/brands/${X}/members`, { email: 'evil@example.test', role: 'admin' });
expect('unknown role refused', r.status, 400);

r = await a.req('POST', `/brands/${X}/members`, { email: 'b@example.test' });
expect('A adds B to X', r.status, 201);
r = await b.req('GET', `/brands/${X}/briefing`);
expect('B (member) now reads X', r.status, 200);
r = await b.req('POST', `/brands/${X}/verify`);
expect('member cannot verify (owners only)', r.status, 403);
r = await b.req('DELETE', `/brands/${X}/members/${'x'}`);
expect('member cannot remove people', r.status, 403);
r = await a.req('POST', `/brands/${X}/verify`);
expect('verify without DNS record', r.status, 422);
r = await a.req('POST', `/brands/${X}/members`, { email: 'new.person@example.test' });
expect('invite someone without an account', r.json?.added, 'invite');
const c = jar();
r = await c.req('POST', '/auth/signup', { name: 'New Person', email: 'new.person@example.test', password: 'a good long password' });
expect('invited person joins X on sign-up', r.json?.brands?.some((x) => x.id === X), true);

r = await b.req('GET', '/session');
expect('B sees two businesses', r.json?.brands?.length, 2);

const stolen = a.cookie;
r = await a.req('POST', '/auth/logout');
expect('A signs out', r.status, 204);
r = await anon.req('GET', '/session', undefined, { Cookie: stolen });
expect('old cookie no longer works', r.json?.user, null);

// Remember me: a persistent cookie only when asked for; otherwise it dies with the browser.
const hasMaxAge = (res) => /Max-Age=\d{4,}/.test(res.setCookie[0] || '');
r = await a.req('POST', '/auth/login', { email: 'a@example.test', password: 'correct horse battery', remember: true });
expect('remember me: cookie kept 30 days', r.status === 200 && hasMaxAge(r), true);
r = await a.req('POST', '/auth/logout');
r = await a.req('POST', '/auth/login', { email: 'a@example.test', password: 'correct horse battery', remember: false });
expect('no remember me: browser-session cookie', r.status === 200 && !hasMaxAge(r), true);
r = await a.req('GET', `/brands/${X}/briefing`);
expect('short session still opens the office', r.status, 200);
r = await a.req('POST', '/auth/logout');
r = await a.req('POST', '/auth/login', { email: 'a@example.test', password: 'correct horse battery' });
expect('remember left out: not remembered', r.status === 200 && !hasMaxAge(r), true);
r = await anon.req('POST', '/auth/login', { email: 'a@example.test', password: 'correct horse battery', remember: 'yes' });
expect('remember must be true or false', r.status, 400);

// Guest demo ("Skip for now"): a throwaway account that can be saved, or is deleted on log out.
const g = jar();
r = await g.req('POST', '/auth/guest', {});
expect('skip for now starts a guest', r.status === 201 && r.json?.user?.guest === true, true);
expect('guest lasts for this browser session only', /Max-Age/.test(r.setCookie[0] || ''), false);
r = await g.req('POST', '/brands', { name: 'Guest Demo Shop', domain: 'guest-demo.example' });
const G = r.json?.id;
expect('guest opens an office', r.status, 201);
r = await g.req('GET', `/brands/${X}/briefing`);
expect('guest cannot read X', r.status, 404);
r = await anon.req('POST', '/auth/signup', { name: 'Sneaky', email: 'someone@guest.invalid', password: 'long enough pass' });
expect('nobody can sign up on the guest domain', r.status, 400);
r = await g.req('POST', '/auth/claim', { name: 'Guest Saved', email: 'a@example.test', password: 'a good long password' });
expect('saving a guest with a taken email is refused', r.status, 409);
r = await g.req('POST', '/auth/claim', { name: 'Guest Saved', email: 'guest.saved@example.test', password: 'a good long password' });
expect('guest saves its account', r.status === 200 && r.json?.user?.guest === false && r.json?.brands?.some((x) => x.id === G), true);
r = await g.req('POST', '/auth/claim', { name: 'Again', email: 'again@example.test', password: 'a good long password' });
expect('a saved account cannot be claimed again', r.status, 400);
r = await anon.req('POST', '/auth/claim', { name: 'Nobody', email: 'nobody2@example.test', password: 'a good long password' });
expect('claim needs a session', r.status, 401);
const g2 = jar();
r = await g2.req('POST', '/auth/guest', {});
r = await g2.req('POST', '/brands', { name: 'Throwaway Demo', domain: 'throwaway.example' });
const T = r.json?.id;
r = await g2.req('POST', `/brands/${T}/members`, { email: 'b@example.test' });
const g3 = jar();
r = await g3.req('POST', '/auth/guest', {});
r = await g3.req('POST', '/brands', { name: 'Gone Demo', domain: 'gone.example' });
const D = r.json?.id;
// The SMU sample office: needs a session, belongs only to whoever opened it, labelled as sample.
r = await anon.req('POST', '/brands/sample', {});
expect('sample office needs a session', r.status, 401);
r = await g3.req('POST', '/brands/sample', {});
const S = r.json?.id;
expect('guest opens the sample office, labelled as sample', r.status === 201 && r.json?.sample === true, true);
r = await g3.req('GET', `/brands/${S}/briefing`);
expect('sample office has answers in it', r.status === 200 && r.json?.kpis?.some((k) => k.value !== null), true);
r = await b.req('GET', `/brands/${S}/briefing`);
expect('someone else cannot read the sample office', r.status, 404);
const guestCookie = g3.cookie;
r = await g3.req('POST', '/auth/logout');
expect('guest logs out', r.status, 204);
r = await anon.req('GET', '/session', undefined, { Cookie: guestCookie });
expect('logged-out guest is gone', r.json?.user, null);
r = await g2.req('POST', '/auth/logout');
r = await b.req('GET', `/brands/${T}/briefing`);
expect('office shared with a real user survives the guest', r.status, 200);
r = await b.req('GET', `/brands/${D}`);
expect('a guest-only office is deleted with the guest', r.status, 404);
r = await b.req('GET', `/brands/${S}`);
expect('a guest sample office is deleted with the guest', r.status, 404);

let limited = 0;
for (let i = 0; i < 10; i += 1) {
  r = await anon.req('POST', '/auth/login', { email: 'brute@example.test', password: `guess number ${i}` });
  if (r.status === 429) limited += 1;
}
expect('password guessing gets rate-limited', limited > 0, true);

console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED');
process.exit(failures ? 1 : 0);
