// The calendar: are the finished tasks moving the numbers? Tasks done per week next to the
// visibility score, and for each finished task the score in the two weeks before and after.
import { db } from '../db.js';
import { trackedBrands } from './brandService.js';
import { actionView, windowStats } from './insights.js';

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const COMPARE = 14 * DAY;
// "15 Dec"
const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

// Everything the calendar shows: tasks done per week next to the score, and before/after per task.
export async function progressData(brand) {
  const now = Date.now();
  const [tracked, runs, actions] = await Promise.all([
    trackedBrands(brand.id),
    db().run.findMany({ where: { brandId: brand.id, createdAt: { gte: new Date(now - 10 * WEEK) } }, take: 5000 }),
    db().action.findMany({ where: { brandId: brand.id } }),
  ]);
  const between = (from, to) => runs.filter((r) => r.createdAt.getTime() > from && r.createdAt.getTime() <= to);

  const weeks = [];
  for (let w = 7; w >= 0; w -= 1) {
    const from = now - (w + 1) * WEEK;
    const to = now - w * WEEK;
    const s = windowStats(between(from, to), tracked);
    const done = actions.filter((a) => a.doneAt && a.doneAt.getTime() > from && a.doneAt.getTime() <= to).length;
    weeks.push({ week: fmt(new Date(to)), done, visibility: s.visibility, runs: s.n });
  }

  const completed = actions
    .filter((a) => a.status === 'done' && a.doneAt)
    .sort((a, b) => b.doneAt - a.doneAt)
    .slice(0, 20)
    .map((a) => {
      const t = a.doneAt.getTime();
      const before = windowStats(between(t - COMPARE, t), tracked);
      const after = windowStats(between(t, Math.min(now, t + COMPARE)), tracked);
      const change = before.visibility === null || after.visibility === null ? null : after.visibility - before.visibility;
      return {
        ...actionView(a),
        doneAt: a.doneAt.toISOString().slice(0, 10),
        before: { visibility: before.visibility, runs: before.n },
        after: { visibility: after.visibility, runs: after.n },
        change,
      };
    });

  const count = (status) => actions.filter((a) => a.status === status).length;
  return {
    brandId: brand.id,
    counts: { done: count('done'), inProgress: count('in_progress'), todo: count('todo'), total: actions.length },
    weeks,
    completed,
  };
}
