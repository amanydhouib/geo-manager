// Weekly checks for one business (services/weeklyCheck.js does the work).
// requireMember has already checked that the caller belongs to req.brand.
import { listChecks, startCheck, RUNS_PER_PROMPT } from '../services/weeklyCheck.js';
import { lastSlot } from '../services/scheduler.js';

// The fields of a Check the app needs (emailedAt becomes a simple yes/no).
const view = (c) => ({
  id: c.id, trigger: c.trigger, status: c.status, engines: c.engines,
  runsPlanned: c.runsPlanned, runsDone: c.runsDone, runsFailed: c.runsFailed,
  error: c.error, emailed: Boolean(c.emailedAt), startedAt: c.startedAt, finishedAt: c.finishedAt,
});

// GET /api/brands/:brandId/checks -> the latest checks and when the next one is due
export async function getChecks(req, res) {
  const next = lastSlot();
  next.setDate(next.getDate() + 7);
  res.json({
    checks: (await listChecks(req.brand.id)).map(view),
    runsPerPrompt: RUNS_PER_PROMPT,
    nextScheduled: process.env.WEEKLY_CHECKS === 'off' || req.brand.sample ? null : next,
  });
}

// POST /api/brands/:brandId/checks -> 202 with the queued check; the work happens in the background
export async function createCheck(req, res) {
  const check = await startCheck(req.brand, 'manual');
  res.status(202).json(view(check));
}
