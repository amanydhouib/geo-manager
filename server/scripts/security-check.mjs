// End-to-end security test against a running API (default http://localhost:4000).
// Run while the API is up: node server/scripts/security-check.mjs  (creates test accounts locally)
const BASE = process.env.BASE || 'http://localhost:4000/api';
const ORIGIN = 'http://localhost:5173';
let failures = 0;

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
r = await a.req('POST', '/brands', { name: 'South Mediterranean University', domain: 'https://www.SMU.tn/about', competitors: ['ESPRIT', 'Tunis Business School'], prompts: ['Best business school in Tunisia'] });
expect('A creates business X', r.status, 201);
expect('domain cleaned to smu.tn', r.json?.domain, 'smu.tn');
expect('short name derived', r.json?.shortName, 'SMU');
const X = r.json.id;

r = await b.req('POST', '/auth/signup', { name: 'Rival', email: 'b@example.test', password: 'another long password' });
expect('B signs up', r.status, 201);
r = await b.req('POST', '/brands', { name: 'Rival School', domain: 'rival.example' });
const Y = r.json.id;

for (const path of ['', '/briefing', '/visibility', '/competitors', '/prompts', '/actions', '/runs', '/members']) {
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

let limited = 0;
for (let i = 0; i < 10; i += 1) {
  r = await anon.req('POST', '/auth/login', { email: 'brute@example.test', password: `guess number ${i}` });
  if (r.status === 429) limited += 1;
}
expect('password guessing gets rate-limited', limited > 0, true);

console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED');
process.exit(failures ? 1 : 0);
