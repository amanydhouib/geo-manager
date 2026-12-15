// Authentication: WHO is calling?
//   loadSession -> req.user from the session cookie (or nothing). Remembered sessions are
//                  renewed at most once a day while used, so you stay signed in until you sign out.
//   requireUser -> 401 unless signed in.
// What a signed-in user may touch is decided in autho.js (authorization).
import { db } from '../db.js';
import { readCookie, setSessionCookie, sessionLifetimeMs, SESSION_COOKIE } from '../lib/cookies.js';
import { sha256 } from '../lib/tokens.js';
import { HttpError } from './errors.js';

const RENEW_AFTER_MS = 86_400_000; // a remembered session is extended once it is a day old

// Runs on every request: finds the session from the cookie and puts the user on req.user.
// Expired sessions are deleted. Never refuses a request by itself (requireUser does that).
export async function loadSession(req, res, next) {
  try {
    const token = readCookie(req, SESSION_COOKIE);
    if (token && token.length <= 100) {
      const session = await db().session.findUnique({ where: { id: sha256(token) }, include: { user: true } });
      const now = Date.now();
      if (session && session.expiresAt.getTime() > now) {
        req.user = session.user;
        req.sessionId = session.id;
        const lifetime = sessionLifetimeMs(true);
        if (session.remember && session.expiresAt.getTime() - now < lifetime - RENEW_AFTER_MS) {
          await db().session.update({ where: { id: session.id }, data: { expiresAt: new Date(now + lifetime) } });
          setSessionCookie(res, token, { remember: true });
        }
      } else if (session) {
        await db().session.deleteMany({ where: { id: session.id } });
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}

// Guard for routes that need a signed-in user.
export function requireUser(req, res, next) {
  if (!req.user) return next(new HttpError(401, 'signed_out', 'Please sign in.'));
  next();
}
