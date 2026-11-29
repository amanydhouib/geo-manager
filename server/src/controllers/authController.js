// Sign up, sign in, sign out, and "who am I" (GET /api/session).
import { db } from '../db.js';
import { HttpError } from '../middleware/errors.js';
import { hashPassword, verifyPassword, burnPasswordCheck } from '../lib/passwords.js';
import { randomToken, sha256 } from '../lib/tokens.js';
import { setSessionCookie, clearSessionCookie, SESSION_DAYS } from '../lib/cookies.js';
import * as check from '../lib/validate.js';

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
}

async function startSession(res, userId) {
  const token = randomToken();
  await db().session.create({
    data: { id: sha256(token), userId, expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000) },
  });
  setSessionCookie(res, token);
}

async function sessionPayload(user) {
  const memberships = await db().membership.findMany({
    where: { userId: user.id },
    include: { brand: true },
    orderBy: { createdAt: 'asc' },
  });
  return {
    app: { name: 'GEO Manager' },
    requireVerification: process.env.REQUIRE_VERIFICATION === 'true',
    user: { id: user.id, name: user.name, email: user.email, initials: initials(user.name) },
    brands: memberships.map(({ brand, role }) => ({
      id: brand.id,
      name: brand.name,
      shortName: brand.shortName,
      domain: brand.domain,
      role,
      verified: Boolean(brand.verifiedAt),
    })),
  };
}

// POST /api/auth/signup
export async function signUp(req, res) {
  const name = check.text(req.body?.name, 'name', { min: 1, max: 80 });
  const email = check.email(req.body?.email);
  const password = check.password(req.body?.password, email);
  if (await db().user.findUnique({ where: { email } })) {
    throw new HttpError(409, 'email_taken', 'An account with this email already exists. Sign in instead.');
  }
  const user = await db().user.create({ data: { name, email, passwordHash: await hashPassword(password) } });
  // Teammates invited before they had an account join their businesses now.
  const invites = await db().invite.findMany({ where: { email } });
  for (const invite of invites) {
    await db().membership.create({ data: { userId: user.id, brandId: invite.brandId, role: invite.role } });
  }
  if (invites.length) await db().invite.deleteMany({ where: { email } });
  await startSession(res, user.id);
  res.status(201).json(await sessionPayload(user));
}

// POST /api/auth/login
export async function signIn(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = email ? await db().user.findUnique({ where: { email } }) : null;
  const ok = user ? await verifyPassword(password, user.passwordHash) : (await burnPasswordCheck(password), false);
  if (!ok) throw new HttpError(401, 'wrong_credentials', 'Email or password is wrong.');
  await db().session.deleteMany({ where: { userId: user.id, expiresAt: { lt: new Date() } } });
  await startSession(res, user.id);
  res.json(await sessionPayload(user));
}

// POST /api/auth/logout
export async function signOut(req, res) {
  if (req.sessionId) await db().session.deleteMany({ where: { id: req.sessionId } });
  clearSessionCookie(res);
  res.status(204).end();
}

// GET /api/session
export async function getSession(req, res) {
  if (!req.user) return res.json({ app: { name: 'GEO Manager' }, user: null, brands: [] });
  res.json(await sessionPayload(req.user));
}
