// ============================================================================
// WEBSITE DATA ACCESS: every call from the public website to the Express API.
// ============================================================================
// Components never call fetch themselves; they use these functions (AGENTS.md §3.3).
// In development Vite forwards /api to http://localhost:4000 (vite.config.js), so the
// browser sees one address and no cross-origin rules get in the way.
// The words themselves live on the server: server/src/content/siteContent.js.

const OFFLINE = 'Could not reach the server. Start everything with: npm --prefix site run dev';

// The one place that calls fetch: sends JSON, throws a readable Error when it fails, returns the JSON.
async function request(method, path, body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(OFFLINE);
  }
  if (!res.ok) {
    let code = 'http_error';
    let message = `The server answered ${res.status}.`;
    try {
      const data = await res.json();
      code = data.error?.code || code;
      message = data.error?.message || message;
    } catch {
      // not JSON: keep the generic message
    }
    const err = new Error(code === 'invalid_email' ? 'invalid_email' : message);
    err.code = code;
    throw err;
  }
  return res.json();
}

// GET /api/site -> name, contacts, navigation, newsletter copy, links to the office
export const getSite = () => request('GET', '/site');

// GET /api/site/home -> the desk, the book, the folders and the other home sections
export const getHome = () => request('GET', '/site/home');

// GET /api/site/about -> The GEO Gazette
export const getAbout = () => request('GET', '/site/about');

// POST /api/newsletter -> saves the address (server/src/controllers/newsletterController.js)
export function subscribeNewsletter(email) {
  const clean = String(email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return Promise.reject(new Error('invalid_email'));
  return request('POST', '/newsletter', { email: clean });
}
