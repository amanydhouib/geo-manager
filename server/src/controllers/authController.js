// Sign up, sign in, sign out, and "who am I" (GET /api/session).
import { db } from '../db.js';
import { HttpError } from '../middleware/errors.js';
import { hashPassword, verifyPassword, burnPasswordCheck } from '../lib/passwords.js';
import { randomToken, sha256 } from '../lib/tokens.js';
import { setSessionCookie, clearSessionCookie, sessionLifetimeMs } from '../lib/cookies.js';
import * as check from '../lib/validate.js';

// "Amany Dhouib" -> "AD": the letters shown in the round account button.
function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
}

// remember: true -> 30 days that renew while used (survives closing the browser);
// false -> until the browser closes, and never longer than 12 hours.
async function startSession(res, userId, remember) {
  const token = randomToken();
  await db().session.create({
    data: { id: sha256(token), userId, remember, expiresAt: new Date(Date.now() + sessionLifetimeMs(remember)) },
  });
  setSessionCookie(res, token, { remember });
}

// What GET /api/session returns: the user (guests get email null) and every business they belong to.
async function sessionPayload(user) {
  const memberships = await db().membership.findMany({
    where: { userId: user.id },
    include: { brand: true },
    orderBy: { createdAt: 'asc' },
  });
  return {
    app: { name: 'GEO Manager' },
    requireVerification: process.env.REQUIRE_VERIFICATION === 'true',
    user: {
      id: user.id,
      name: user.name,
      email: check.isGuestEmail(user.email) ? null : user.email,
      initials: initials(user.name),
      guest: check.isGuestEmail(user.email),
    },
    brands: memberships.map(({ brand, role }) => ({
      id: brand.id,
      name: brand.name,
      shortName: brand.shortName,
      domain: brand.domain,
      role,
      verified: Boolean(brand.verifiedAt),
      sample: brand.sample,
    })),
  };
}

// POST /api/auth/signup
export async function signUp(req, res) {
  const name = check.text(req.body?.name, 'name', { min: 1, max: 80 });
  const email = check.email(req.body?.email);
  const password = check.password(req.body?.password, email);
  const remember = check.flag(req.body?.remember, 'remember', true);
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
  await startSession(res, user.id, remember);
  res.status(201).json(await sessionPayload(user));
}

// POST /api/auth/login
export async function signIn(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const remember = check.flag(req.body?.remember, 'remember', false);
  const user = email ? await db().user.findUnique({ where: { email } }) : null;
  const ok = user ? await verifyPassword(password, user.passwordHash) : (await burnPasswordCheck(password), false);
  if (!ok) throw new HttpError(401, 'wrong_credentials', 'Email or password is wrong.');
  await db().session.deleteMany({ where: { userId: user.id, expiresAt: { lt: new Date() } } });
  await startSession(res, user.id, remember);
  res.json(await sessionPayload(user));
}

// Deletes a guest and every office only it could open (a guest can never log back in).
async function removeGuest(userId) {
  const mine = await db().membership.findMany({ where: { userId }, select: { brandId: true } });
  for (const { brandId } of mine) {
    const others = await db().membership.count({ where: { brandId, userId: { not: userId } } });
    if (!others) await db().brand.delete({ where: { id: brandId } });
  }
  await db().user.delete({ where: { id: userId } });
}

// POST /api/auth/guest  ("Sign in as SMU (demo)" on the login and sign-up pages)
// A throwaway account with no password, for this browser session only: closing the browser
// brings back the login page. Guests left behind (no live session, over an hour old) are cleared here.
export async function startGuest(req, res) {
  const stale = await db().user.findMany({
    where: {
      email: { endsWith: `@${check.GUEST_DOMAIN}` },
      createdAt: { lt: new Date(Date.now() - 3_600_000) },
      sessions: { none: { expiresAt: { gt: new Date() } } },
    },
    select: { id: true },
  });
  for (const { id } of stale) await removeGuest(id);

  const user = await db().user.create({
    data: {
      name: 'Guest',
      email: `guest-${randomToken().slice(0, 16).toLowerCase()}@${check.GUEST_DOMAIN}`,
      passwordHash: await hashPassword(randomToken()), // random and never shown: nobody can log in as a guest
    },
  });
  await startSession(res, user.id, false);
  res.status(201).json(await sessionPayload(user));
}

// POST /api/auth/claim  (guests only) -> turns the guest into a real account and keeps its offices.
export async function claimGuest(req, res) {
  if (!check.isGuestEmail(req.user.email)) throw new HttpError(400, 'not_guest', 'This account already has an email and password.');
  const name = check.text(req.body?.name, 'name', { min: 1, max: 80 });
  const email = check.email(req.body?.email);
  const password = check.password(req.body?.password, email);
  if (await db().user.findUnique({ where: { email } })) {
    throw new HttpError(409, 'email_taken', 'An account with this email already exists. Log in instead.');
  }
  const user = await db().user.update({
    where: { id: req.user.id },
    data: { name, email, passwordHash: await hashPassword(password) },
  });
  const invites = await db().invite.findMany({ where: { email } });
  for (const invite of invites) {
    await db().membership.upsert({
      where: { userId_brandId: { userId: user.id, brandId: invite.brandId } },
      create: { userId: user.id, brandId: invite.brandId, role: invite.role },
      update: {},
    });
  }
  if (invites.length) await db().invite.deleteMany({ where: { email } });
  res.json(await sessionPayload(user));
}

// POST /api/auth/logout
// A guest can never log back in, so logging out deletes the guest and the offices only it could open.
export async function signOut(req, res) {
  if (req.user && check.isGuestEmail(req.user.email)) {
    await removeGuest(req.user.id);
  } else if (req.sessionId) {
    await db().session.deleteMany({ where: { id: req.sessionId } });
  }
  clearSessionCookie(res);
  res.status(204).end();
}

// GET /api/session
export async function getSession(req, res) {
  if (!req.user) return res.json({ app: { name: 'GEO Manager' }, user: null, brands: [] });
  res.json(await sessionPayload(req.user));
}
