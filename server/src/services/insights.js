// Turns one business's stored runs and actions into what its office shows: the briefing, the
// visibility score, share of voice, per-engine and per-prompt results. Everything is computed
// from runs (scores are probabilistic); with no runs yet, numbers are null and the copy says so.
import { db } from '../db.js';
import { trackedBrands } from './brandService.js';
import { ENGINES } from './engineService.js';

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const IMPACT = { high: 0, medium: 1, low: 2 };
const STATUS = { in_progress: 0, todo: 1, done: 2 };

// Small formatters: "15 Dec", "2026-12-15", a percentage, and a run's list of mentions.
const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const iso = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null);
const pct = (n, d) => (d ? Math.round((n / d) * 100) : null);
const mentionList = (r) => (Array.isArray(r.mentions) ? r.mentions : []);
// Display names for every engine id a run can carry (only local, gemini and claude can be called today).
const ENGINE_NAMES = { chatgpt: 'ChatGPT', gemini: 'Gemini', perplexity: 'Perplexity', claude: 'Claude', ai_overviews: 'AI Overviews', copilot: 'Copilot', local: 'Local AI' };

// Visibility of one run for one tracked brand: named first counts most, recommended beats named.
function runScore(run, brandId, isBrand) {
  const m = mentionList(run).find((x) => x.brandId === brandId);
  if (!m) return 0;
  const w = { 1: 1, 2: 0.85, 3: 0.7 }[m.position] ?? 0.55;
  return w * (isBrand ? (run.recommended ? 1 : 0.8) : 0.9);
}

// All the numbers for one set of runs (one week, one engine...): visibility, share of voice per
// brand, recommended rate, mention rate, average position. tracked[0] is always the business itself.
export function windowStats(runs, tracked) {
  const n = runs.length;
  const brand = tracked[0];
  const counts = Object.fromEntries(tracked.map((t) => [t.id, 0]));
  runs.forEach((r) => mentionList(r).forEach((m) => { if (m.brandId in counts) counts[m.brandId] += 1; }));
  const totalMentions = Object.values(counts).reduce((a, b) => a + b, 0);
  const score = (id, isBrand) => (n ? Math.round((runs.reduce((s, r) => s + runScore(r, id, isBrand), 0) / n) * 100) : null);
  const mentionedRuns = runs.filter((r) => r.mentioned);
  return {
    n,
    visibility: score(brand.id, true),
    share: Object.fromEntries(tracked.map((t) => [t.id, pct(counts[t.id], totalMentions)])),
    scoreOf: (t) => score(t.id, t.isBrand),
    recommendation: pct(runs.filter((r) => r.recommended).length, n),
    mentionRate: pct(mentionedRuns.length, n),
    avgPosition: mentionedRuns.length ? Math.round((mentionedRuns.reduce((s, r) => s + (r.position || 0), 0) / mentionedRuns.length) * 10) / 10 : null,
    totalMentions,
  };
}

// Change since last week, one decimal (null when either week has no number).
const delta = (now, before) => (now === null || before === null ? null : Math.round((now - before) * 10) / 10);
// "up", "down" or "flat" for the arrow; lowerIsBetter flips it (a lower average position is good).
const trendOf = (d, lowerIsBetter = false) => (d === null ? 'flat' : d === 0 ? 'flat' : (d > 0) !== lowerIsBetter ? 'up' : 'down');

// The four key numbers on the briefing, each with last week's change and an explanation.
function kpis(cur, prev, shortName, brandId) {
  const rows = [
    ['visibility', 'Visibility score', cur.visibility, prev.visibility, '/100', 'pts', `Share of runs mentioning ${shortName}, weighted by position`],
    ['share_of_voice', 'Share of voice', cur.share[brandId], prev.share[brandId], '%', 'pts', `${shortName} mentions ÷ all tracked-brand mentions`],
    ['recommendation_rate', 'Recommended', cur.recommendation, prev.recommendation, '%', 'pts', `Runs where ${shortName} is suggested, not just named`],
    ['avg_position', 'Avg. position', cur.avgPosition, prev.avgPosition, '', '', 'Order of first mention when named (lower is better)'],
  ];
  return rows.map(([id, label, value, before, unit, deltaUnit, hint]) => {
    const d = delta(value, before);
    return { id, label, value, unit, delta: d, deltaUnit, trend: trendOf(d, id === 'avg_position'), hint };
  });
}

// A task as the app shows it (dates as YYYY-MM-DD).
export function actionView(a) {
  return {
    id: a.id, title: a.title, why: a.why, targetMetric: a.targetMetric, impact: a.impact, effort: a.effort,
    owner: a.owner, status: a.status, dueDate: iso(a.dueDate), engines: Array.isArray(a.engines) ? a.engines : [], evidence: 'plan',
  };
}

// Task order: in progress first, then to do, then done; inside each, high impact and earliest due first.
export function sortActions(actions) {
  return [...actions].sort((a, b) => STATUS[a.status] - STATUS[b.status] || IMPACT[a.impact] - IMPACT[b.impact] || (a.dueDate ?? 0) - (b.dueDate ?? 0));
}

// Everything the office needs, computed once per request.
export async function officeData(brand) {
  const now = Date.now();
  const [tracked, runs, actions, prompts] = await Promise.all([
    trackedBrands(brand.id),
    db().run.findMany({ where: { brandId: brand.id, createdAt: { gte: new Date(now - 8 * WEEK) } }, orderBy: { createdAt: 'desc' }, take: 3000 }),
    db().action.findMany({ where: { brandId: brand.id } }),
    db().prompt.findMany({ where: { brandId: brand.id }, orderBy: { createdAt: 'asc' } }),
  ]);
  const inWindow = (w) => runs.filter((r) => r.createdAt.getTime() > now - (w + 1) * WEEK && r.createdAt.getTime() <= now - w * WEEK);
  const cur = windowStats(inWindow(0), tracked);
  const prev = windowStats(inWindow(1), tracked);
  const competitorRows = tracked.slice(1);

  const period = { label: `Last 7 days · ${fmt(new Date(now - WEEK + DAY))} – ${fmt(new Date(now))}`, start: iso(now - WEEK + DAY), end: iso(now), runsThisWeek: cur.n };

  const shareOfVoice = cur.totalMentions
    ? tracked.map((t) => ({ brandId: t.id, name: t.name, share: cur.share[t.id] ?? 0, delta: delta(cur.share[t.id], prev.share[t.id]), visibility: cur.scoreOf(t), isBrand: t.isBrand }))
        .sort((a, b) => b.share - a.share)
    : [];
  const leader = shareOfVoice.find((r) => !r.isBrand) || null;

  // Weekly points, oldest first, only weeks that have runs.
  const trendPoints = [];
  for (let w = 7; w >= 0; w -= 1) {
    const wr = inWindow(w);
    if (!wr.length) continue;
    const s = windowStats(wr, tracked);
    const leadT = leader ? tracked.find((t) => t.id === leader.brandId) : null;
    trendPoints.push({ week: fmt(new Date(now - w * WEEK)), brand: s.visibility, leader: leadT ? s.scoreOf(leadT) : null });
  }

  const engineIds = [...new Set(inWindow(0).map((r) => r.engine))];
  const engines = engineIds.map((id) => {
    const s = windowStats(inWindow(0).filter((r) => r.engine === id), tracked);
    const p = windowStats(inWindow(1).filter((r) => r.engine === id), tracked);
    return { engineId: id, name: ENGINE_NAMES[id] ?? ENGINES[id]?.name ?? id, score: s.visibility, delta: delta(s.visibility, p.visibility), runs: s.n };
  }).sort((a, b) => b.score - a.score);

  const promptRows = prompts.map((p) => {
    const pr = runs.filter((r) => r.prompt.trim().toLowerCase() === p.text.trim().toLowerCase());
    const named = pr.filter((r) => r.mentioned);
    return {
      id: p.id, text: p.text, language: p.language, topic: p.topic, runs: pr.length,
      mentionRate: pct(named.length, pr.length),
      position: named.length ? Math.round(named.reduce((s, r) => s + (r.position || 0), 0) / named.length) : null,
    };
  });

  const alerts = [];
  const today = iso(now);
  if (brand.sample) alerts.push({ id: 'al_sample', severity: 'low', engine: null, engineName: null, title: 'This office runs on sample data', detail: 'The answers before today are made up for a demo, not what the engines say about this business. Calls you make in the phone booth are real.', date: today });
  if (!brand.verifiedAt && !brand.sample) alerts.push({ id: 'al_verify', severity: 'medium', engine: null, engineName: null, title: `${brand.domain} is not verified`, detail: 'Add the DNS record from the verification page so no one else can claim your business.', date: today });
  if (!cur.n) alerts.push({ id: 'al_no_runs', severity: 'medium', engine: null, engineName: null, title: 'No engine answers this week', detail: 'Make a call in the phone booth, or press Ask the engines now there. Every answer is stored and counted.', date: today });
  promptRows.filter((p) => p.runs > 0 && p.mentionRate === 0).slice(0, 2).forEach((p) => alerts.push({ id: `al_p_${p.id}`, severity: 'high', engine: null, engineName: null, title: `Not named for “${p.text}”`, detail: `${p.runs} answer${p.runs > 1 ? 's' : ''}, none mention ${brand.shortName}.`, date: today }));
  const ours = shareOfVoice.find((r) => r.isBrand);
  if (leader && ours && leader.share > ours.share) alerts.push({ id: 'al_leader', severity: 'medium', engine: null, engineName: null, title: `${leader.name} leads share of voice`, detail: `${leader.share}% of mentions, against ${ours.share}% for ${brand.shortName}.`, date: today });
  const vd = delta(cur.visibility, prev.visibility);
  if (vd !== null && vd <= -5) alerts.push({ id: 'al_drop', severity: 'high', engine: null, engineName: null, title: `Visibility fell ${Math.abs(vd)} points`, detail: 'Compare this week’s answers with last week’s in the phone booth history.', date: today });

  const open = sortActions(actions).filter((a) => a.status !== 'done');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const answers = `${cur.n} answer${cur.n === 1 ? '' : 's'}`;
  const change = vd === null ? '' : vd >= 0 ? `, up ${vd} points` : `, down ${Math.abs(vd)} points`;
  const headline = cur.n
    ? cur.mentionRate === 0
      ? `${brand.shortName} was not named in ${cur.n === 1 ? 'the 1 answer' : `any of ${answers}`} this week${change}.`
      : `${brand.shortName} was named in ${cur.mentionRate}% of ${answers} this week${change}.`
    : 'Your office is ready. Make a first call in the phone booth so I have something to read.';
  const best = promptRows.filter((p) => p.runs).sort((a, b) => b.mentionRate - a.mentionRate)[0];
  const summary = cur.n
    ? [
        `Visibility is ${cur.visibility}/100 across ${engines.length} engine${engines.length > 1 ? 's' : ''}.`,
        best ? `Your strongest question is “${best.text}”.` : '',
        leader ? `${leader.name} is the competitor named most often.` : 'Add competitors to see who takes your place.',
        open.length ? `Start with: ${open[0].title[0].toLowerCase()}${open[0].title.slice(1)}.` : 'Every task is done. I will set new ones after the next answers.',
      ].filter(Boolean).join(' ')
    : `No engine answers yet for ${brand.name}. Once you ask questions, I will tell you where you stand, who takes your place, and what to fix first.`;

  return {
    period,
    kpis: kpis(cur, prev, brand.shortName, brand.id),
    briefing: { greeting, headline, summary, alerts, topActions: open.slice(0, 3).map(actionView) },
    trend: { leaderName: leader?.name ?? null, points: trendPoints },
    engines,
    shareOfVoice,
    competitors: competitorRows.map((c) => ({ id: c.id, name: c.name, category: '' })),
    prompts: promptRows,
  };
}
