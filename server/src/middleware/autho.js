// Authorization: may this signed-in user touch THIS business?
//   requireMember            -> 404 unless the user is a member of :brandId, so a business you
//                               don't belong to looks exactly like one that doesn't exist
//                               (no peeking at competitors)
//   requireMember({ owner }) -> 403 unless the member is an owner (team changes, verification)
//   allowUnverified          -> lets the verification routes through when REQUIRE_VERIFICATION is on
// Who the caller is comes from auth.js (authentication), which runs first.
import { db } from '../db.js';
import { HttpError } from './errors.js';

// Guard for every /api/brands/:brandId route. Sets req.brand and req.membership for the controller.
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

// Put before requireMember on the routes a not-yet-verified business still needs (read it, verify it).
export function allowUnverified(req, res, next) {
  req.allowUnverified = true;
  next();
}
