// Minimal cookie helpers (no dependency). The session cookie is:
//   HttpOnly  -> page JavaScript can't read it (an XSS bug can't steal it)
//   SameSite=Lax -> other sites can't make the browser send it with their forms
//   Secure    -> HTTPS only, in production (COOKIE_SECURE=true or NODE_ENV=production)

export const SESSION_COOKIE = 'gm_session';
export const SESSION_DAYS = 30;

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

function secure() {
  return process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
}

export function setSessionCookie(res, token) {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_DAYS * 24 * 60 * 60}`,
  ];
  if (secure()) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res) {
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (secure()) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}
