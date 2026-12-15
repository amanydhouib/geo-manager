// Minimal cookie helpers (no dependency). The session cookie is:
//   HttpOnly  -> page JavaScript can't read it (an XSS bug can't steal it)
//   SameSite=Lax -> other sites can't make the browser send it with their forms
//   Secure    -> HTTPS only, in production (COOKIE_SECURE=true or NODE_ENV=production)

export const SESSION_COOKIE = 'gm_session';
// "Remember me" on: the cookie survives closing the browser and the session lasts 30 days,
// renewed while you keep using it. Off: the cookie dies with the browser, and the server
// forgets the session after 12 hours whatever happens.
export const REMEMBER_DAYS = 30;
export const SHORT_HOURS = 12;

// How long a session stays valid on the server: 30 days with "Remember me", 12 hours without.
export function sessionLifetimeMs(remember) {
  return remember ? REMEMBER_DAYS * 86_400_000 : SHORT_HOURS * 3_600_000;
}

// Reads one cookie from the request's Cookie header (Express does not parse cookies by itself).
export function readCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i === -1) continue;
    if (part.slice(0, i).trim() === name) {
      try {
        return decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

// true = add the Secure flag (cookie sent over HTTPS only).
function secure() {
  return process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
}

// Sends the session cookie to the browser after sign-in.
export function setSessionCookie(res, token, { remember = false } = {}) {
  const parts = [`${SESSION_COOKIE}=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax'];
  // No Max-Age = a browser-session cookie: gone when the browser closes.
  if (remember) parts.push(`Max-Age=${REMEMBER_DAYS * 24 * 60 * 60}`);
  if (secure()) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}

// Tells the browser to delete the session cookie (sign-out).
export function clearSessionCookie(res) {
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (secure()) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}
