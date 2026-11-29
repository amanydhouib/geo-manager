// Who is calling, and may they touch this business?
//   loadSession   -> req.user from the session cookie (or nothing)
//   requireUser   -> 401 unless signed in
//   requireMember -> 404 unless the user is a member of :brandId, so a business you don't belong to
//                    looks exactly like one that doesn't exist (no peeking at competitors)
import { db } from '../db.js';
import { readCookie, SESSION_COOKIE } from '../lib/cookies.js';
import { sha256 } from '../lib/tokens.js';
import { HttpError } from './errors.js';

export async function loadSession(req, res, next) {
  try {
    const token = readCookie(req, SESSION_COOKIE);
    if (token && token.length <= 100) {
      const session = await db().session.findUnique({ where: { id: sha256(token) }, include: { user: true } });
      if (session && session.expiresAt > new Date()) {
        req.user = session.user;
        req.sessionId = session.id;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}

export function requireUser(req, res, next) {
  if (!req.user) return next(new HttpError(401, 'signed_out', 'Please sign in.'));
  next();
}

export function requireMember({ owner = false } = {}) {
  return async (req, res, next) => {
    try {
      if (!req.user) throw new HttpError(401, 'signed_out', 'Please sign in.');
      const brandId = String(req.params.brandId || '');
      const membership = brandId
        ? await db().membership.findUnique({
            where: { userId_brandId: { userId: req.user.id, brandId } },
            include: { brand: true },
          })
        : null;
      if (!membership) throw new HttpError(404, 'brand_not_found', 'No business found.');
      if (owner && membership.role !== 'owner') {
        throw new HttpError(403, 'owners_only', 'Only an owner of this business can do that.');
      }
      if (process.env.REQUIRE_VERIFICATION === 'true' && !membership.brand.verifiedAt && !req.allowUnverified) {
        throw new HttpError(403, 'not_verified', 'Prove you own this business first.');
      }
      req.membership = membership;
      req.brand = membership.brand;
      next();
    } catch (err) {
      next(err);
    }
  };
}

// Lets the verification routes through even when REQUIRE_VERIFICATION is on.
export function allowUnverified(req, res, next) {
  req.allowUnverified = true;
  next();
}
