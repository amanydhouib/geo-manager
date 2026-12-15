// One business's office. requireMember has already checked that the caller belongs to
// req.brand; every query below is scoped to req.brand.id, so ids from the URL can't reach
// another business's rows.
import { db } from '../db.js';
import { HttpError } from '../middleware/errors.js';
import * as check from '../lib/validate.js';
import { officeData, actionView, sortActions } from '../services/insights.js';
import { sourcesData } from '../services/sources.js';
import { progressData } from '../services/progress.js';

// GET /api/brands/:brandId/sources
export async function getSources(req, res) {
  res.json(await sourcesData(req.brand));
}

// GET /api/brands/:brandId/progress
export async function getProgress(req, res) {
  res.json(await progressData(req.brand));
}

// GET /api/brands/:brandId/briefing
export async function getBriefing(req, res) {
  const d = await officeData(req.brand);
  res.json({
    brandId: req.brand.id,
    period: d.period,
    ...d.briefing,
    kpis: d.kpis,
    trend: d.trend,
    engines: d.engines,
    shareOfVoice: d.shareOfVoice,
    siteFindings: [],
  });
}

// GET /api/brands/:brandId/visibility
export async function getVisibility(req, res) {
  const d = await officeData(req.brand);
  res.json({ brandId: req.brand.id, period: d.period, score: d.kpis[0], kpis: d.kpis, trend: d.trend, engines: d.engines });
}

// GET /api/brands/:brandId/competitors
export async function getCompetitors(req, res) {
  const d = await officeData(req.brand);
  res.json({ brandId: req.brand.id, period: d.period, competitors: d.competitors, shareOfVoice: d.shareOfVoice });
}

// POST /api/brands/:brandId/competitors  { name }
export async function addCompetitor(req, res) {
  const name = check.text(req.body?.name, 'name', { min: 2, max: 100 });
  if ((await db().competitor.count({ where: { brandId: req.brand.id } })) >= 12) throw new HttpError(400, 'too_many', 'Track at most 12 competitors.');
  const c = await db().competitor.create({ data: { brandId: req.brand.id, name } });
  res.status(201).json({ id: c.id, name: c.name, category: '' });
}

// DELETE /api/brands/:brandId/competitors/:id
export async function removeCompetitor(req, res) {
  await db().competitor.deleteMany({ where: { id: String(req.params.id), brandId: req.brand.id } });
  res.status(204).end();
}

// GET /api/brands/:brandId/prompts
export async function getPrompts(req, res) {
  res.json((await officeData(req.brand)).prompts);
}

// POST /api/brands/:brandId/prompts  { text, language?, topic? }
export async function addPrompt(req, res) {
  const text = check.text(req.body?.text, 'text', { min: 3, max: 300 });
  const language = check.oneOf(req.body?.language || 'en', 'language', ['en', 'fr', 'ar', 'de', 'es', 'it']);
  const topic = check.text(req.body?.topic, 'topic', { max: 40, optional: true });
  if ((await db().prompt.count({ where: { brandId: req.brand.id } })) >= 60) throw new HttpError(400, 'too_many', 'Track at most 60 prompts.');
  const p = await db().prompt.create({ data: { brandId: req.brand.id, text, language, topic } });
  res.status(201).json({ id: p.id, text: p.text, language: p.language, topic: p.topic, runs: 0, mentionRate: null, position: null });
}

// DELETE /api/brands/:brandId/prompts/:id
export async function removePrompt(req, res) {
  await db().prompt.deleteMany({ where: { id: String(req.params.id), brandId: req.brand.id } });
  res.status(204).end();
}

// GET /api/brands/:brandId/actions
export async function getActions(req, res) {
  const actions = await db().action.findMany({ where: { brandId: req.brand.id } });
  res.json(sortActions(actions).map(actionView));
}

// PATCH /api/brands/:brandId/actions/:actionId  { status }
export async function updateAction(req, res) {
  const status = check.oneOf(req.body?.status, 'status', ['todo', 'in_progress', 'done']);
  const found = await db().action.findFirst({ where: { id: String(req.params.actionId), brandId: req.brand.id } });
  if (!found) throw new HttpError(404, 'action_not_found', 'No such task.');
  const updated = await db().action.update({
    where: { id: found.id },
    data: { status, doneAt: status === 'done' ? new Date() : null },
  });
  res.json(actionView(updated));
}
