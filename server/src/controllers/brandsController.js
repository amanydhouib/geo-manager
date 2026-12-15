// Businesses: create one (you become its owner), read it, prove you own its domain, manage the team.
import { resolveTxt } from 'node:dns/promises';
import { db } from '../db.js';
import { HttpError } from '../middleware/errors.js';
import { randomToken } from '../lib/tokens.js';
import * as check from '../lib/validate.js';
import { shortNameFor, verifyRecord } from '../services/brandService.js';
import { starterActions } from '../services/starterPlan.js';
import { createSampleOffice } from '../services/sampleOffice.js';

// One business as the app sees it: its details, the caller's role, and the DNS record to add
// if the domain is not verified yet.
function brandView(brand, role) {
  return {
    id: brand.id,
    name: brand.name,
    shortName: brand.shortName,
    domain: brand.domain,
    website: `https://${brand.domain}`,
    category: brand.category,
    city: brand.city,
    role,
    verified: Boolean(brand.verifiedAt),
    verifiedAt: brand.verifiedAt,
    sample: brand.sample,
    verification: brand.verifiedAt ? null : verifyRecord(brand),
  };
}

// POST /api/brands
export async function createBrand(req, res) {
  const name = check.text(req.body?.name, 'name', { min: 2, max: 100 });
  const domain = check.domain(req.body?.domain);
  const shortName = check.text(req.body?.shortName, 'shortName', { max: 30, optional: true }) || shortNameFor(name);
  const category = check.text(req.body?.category, 'category', { max: 80, optional: true });
  const city = check.text(req.body?.city, 'city', { max: 80, optional: true });
  const competitors = check.list(req.body?.competitors, 'competitors', { max: 8, itemMax: 100 });
  const prompts = check.list(req.body?.prompts, 'prompts', { max: 20, itemMax: 300 });

  const count = await db().membership.count({ where: { userId: req.user.id } });
  if (count >= 20) throw new HttpError(400, 'too_many_brands', 'You can manage up to 20 businesses.');

  const brand = await db().$transaction(async (tx) => {
    const created = await tx.brand.create({
      data: { name, shortName, domain, category, city, verifyToken: randomToken(18) },
    });
    await tx.membership.create({ data: { userId: req.user.id, brandId: created.id, role: 'owner' } });
    if (competitors.length) await tx.competitor.createMany({ data: competitors.map((c) => ({ brandId: created.id, name: c })) });
    if (prompts.length) {
      await tx.prompt.createMany({
        data: prompts.map((text) => ({ brandId: created.id, text, language: /[àâçéèêëîïôûùüÿœ]|\b(le|la|les|meilleure?|école|université)\b/i.test(text) ? 'fr' : 'en' })),
      });
    }
    const plan = starterActions(created, { hasCompetitors: competitors.length > 0, hasPrompts: prompts.length > 0 });
    await tx.action.createMany({ data: plan.map((a) => ({ ...a, brandId: created.id })) });
    return created;
  });
  res.status(201).json(brandView(brand, 'owner'));
}

// POST /api/brands/sample -> the SMU sample office (made-up answers, labelled), for demos.
export async function createSample(req, res) {
  const count = await db().membership.count({ where: { userId: req.user.id } });
  if (count >= 20) throw new HttpError(400, 'too_many_brands', 'You can manage up to 20 businesses.');
  const brand = await createSampleOffice(req.user.id);
  res.status(201).json(brandView(brand, 'owner'));
}

// GET /api/brands/:brandId
export async function getBrand(req, res) {
  res.json(brandView(req.brand, req.membership.role));
}

// POST /api/brands/:brandId/verify — looks for the TXT record on the domain (or _geo-manager.<domain>).
export async function verifyBrand(req, res) {
  const brand = req.brand;
  if (brand.verifiedAt) return res.json(brandView(brand, req.membership.role));
  const record = verifyRecord(brand);
  const found = [];
  for (const host of [record.host, record.altHost]) {
    try {
      const rows = await resolveTxt(host);
      found.push(...rows.map((parts) => parts.join('')));
    } catch {
      // no record on this name; try the next one
    }
  }
  if (!found.includes(record.value)) {
    throw new HttpError(422, 'record_not_found', `No TXT record "${record.value}" found on ${record.host} yet. DNS changes can take a few minutes, sometimes an hour.`);
  }
  // One verified business per domain: a competitor can't verify a domain you already own.
  const taken = await db().brand.findFirst({ where: { domain: brand.domain, verifiedAt: { not: null }, NOT: { id: brand.id } } });
  if (taken) throw new HttpError(409, 'domain_taken', `${brand.domain} is already verified by another account. Ask its owner to invite you.`);
  const updated = await db().brand.update({ where: { id: brand.id }, data: { verifiedAt: new Date() } });
  await db().action.updateMany({
    where: { brandId: brand.id, title: `Prove you own ${brand.domain}`, status: { not: 'done' } },
    data: { status: 'done', doneAt: new Date() },
  });
  res.json(brandView(updated, req.membership.role));
}

// GET /api/brands/:brandId/members
export async function listMembers(req, res) {
  const [members, invites] = await Promise.all([
    db().membership.findMany({ where: { brandId: req.brand.id }, include: { user: true }, orderBy: { createdAt: 'asc' } }),
    db().invite.findMany({ where: { brandId: req.brand.id }, orderBy: { createdAt: 'asc' } }),
  ]);
  res.json({
    members: members.map((m) => ({ userId: m.userId, name: m.user.name, email: m.user.email, role: m.role, isYou: m.userId === req.user.id })),
    invites: invites.map((i) => ({ id: i.id, email: i.email, role: i.role })),
  });
}

// POST /api/brands/:brandId/members  { email, role }  (owners only)
export async function addMember(req, res) {
  const email = check.email(req.body?.email);
  const role = check.oneOf(req.body?.role || 'member', 'role', ['owner', 'member']);
  const user = await db().user.findUnique({ where: { email } });
  if (user) {
    const existing = await db().membership.findUnique({ where: { userId_brandId: { userId: user.id, brandId: req.brand.id } } });
    if (existing) throw new HttpError(409, 'already_member', `${email} is already on this team.`);
    await db().membership.create({ data: { userId: user.id, brandId: req.brand.id, role } });
    return res.status(201).json({ added: 'member', email });
  }
  await db().invite.upsert({
    where: { brandId_email: { brandId: req.brand.id, email } },
    create: { brandId: req.brand.id, email, role },
    update: { role },
  });
  res.status(201).json({ added: 'invite', email });
}

// DELETE /api/brands/:brandId/members/:userId  (owners only; the last owner can't be removed)
export async function removeMember(req, res) {
  const target = await db().membership.findUnique({ where: { userId_brandId: { userId: String(req.params.userId), brandId: req.brand.id } } });
  if (!target) throw new HttpError(404, 'member_not_found', 'No such teammate.');
  if (target.role === 'owner') {
    const owners = await db().membership.count({ where: { brandId: req.brand.id, role: 'owner' } });
    if (owners <= 1) throw new HttpError(400, 'last_owner', 'A business needs at least one owner.');
  }
  await db().membership.delete({ where: { userId_brandId: { userId: target.userId, brandId: req.brand.id } } });
  res.status(204).end();
}

// DELETE /api/brands/:brandId/invites/:inviteId  (owners only)
export async function cancelInvite(req, res) {
  await db().invite.deleteMany({ where: { id: String(req.params.inviteId), brandId: req.brand.id } });
  res.status(204).end();
}
