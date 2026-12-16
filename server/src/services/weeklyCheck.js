// ============================================================================
// WEEKLY CHECKS: the manager's Monday routine.
// ============================================================================
// A check asks every tracked prompt to every available engine, RUNS_PER_PROMPT times
// (answers vary from one call to the next, so one answer proves little), reads each
// answer with the mention detector and stores it as a Run with source "weekly".
// Every number in the office (visibility, share of voice...) is computed from those runs.
//
// Why a queue: engine calls are slow and cost money, so they never happen inside a user's
// request (AGENTS.md §4). Starting a check only adds it to the queue and answers at once
// (HTTP 202). The queue works through one check at a time in the background, so a small
// computer running the local model is never asked two things at once.
//
// Who starts a check:
//   - services/scheduler.js, every Monday morning, for each business;
//   - a team member, with "Ask the engines now" in the phone booth
//     (POST /api/brands/:brandId/checks, controllers/checksController.js).
// When a check finishes, services/briefingEmail.js mails the briefing to the team.
import { db } from '../db.js';
import { HttpError } from '../middleware/errors.js';
import { trackedBrands } from './brandService.js';
import { analyzeAnswer } from './mentionService.js';
import { askEngine, engineError, engineStatus } from './engineService.js';
import { saveRun } from './runStore.js';
import { DEMO_HINT, DEMO_HINT_TAG } from './sampleOffice.js';
import { sendBriefingEmail } from './briefingEmail.js';

// Reads a whole number from .env, kept between min and max (fallback if missing or not a number).
const intEnv = (name, min, max, fallback) => {
  const n = Number.parseInt(process.env[name], 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export const RUNS_PER_PROMPT = intEnv('WEEKLY_RUNS_PER_PROMPT', 1, 10, 3);
const MAX_PROMPTS = 20; // a cost guard: at most 20 questions per business per check
const CALL_TIMEOUT_MS = 120_000; // one engine answer may take up to 2 minutes
const GIVE_UP_AFTER = 3; // failures in a row with nothing saved = the engine is down, stop
// Free tiers limit calls per minute; Gemini's free tier allows about 10, so we pace it.
const PAUSE_MS = { gemini: 6500 };

const ACTIVE = ['queued', 'running'];
let queue = Promise.resolve(); // the chain of checks waiting their turn
// Waits ms milliseconds.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The engines that can answer right now (Ollama running, API keys set).
export async function availableEngineIds() {
  const list = await engineStatus();
  return list.filter((e) => e.available).map((e) => e.id);
}

// Puts a check in the queue and returns it at once (status "queued").
// trigger: "schedule" (the Monday scheduler) or "manual" (a member pressed the button).
export async function startCheck(brand, trigger) {
  const active = await db().check.findFirst({ where: { brandId: brand.id, status: { in: ACTIVE } } });
  if (active) throw new HttpError(409, 'check_running', 'The engines are already being asked. Wait for this check to finish.');

  const prompts = await db().prompt.count({ where: { brandId: brand.id } });
  if (!prompts) throw new HttpError(400, 'no_prompts', 'Add at least one question to track first.');

  const engines = await availableEngineIds();
  if (!engines.length) {
    throw new HttpError(503, 'no_engine', 'No engine can answer right now. Start Ollama, or add GEMINI_API_KEY in server/.env.');
  }

  const check = await db().check.create({
    data: {
      brandId: brand.id,
      trigger,
      status: 'queued',
      engines,
      runsPlanned: Math.min(prompts, MAX_PROMPTS) * engines.length * RUNS_PER_PROMPT,
    },
  });
  // Chain it after the checks already waiting. A crash in one check never stops the queue.
  queue = queue.then(() => runCheck(check.id)).catch((err) => console.error('Weekly check crashed:', err));
  return check;
}

// Does the work of one check. Runs in the background, never inside a request.
async function runCheck(checkId) {
  const check = await db().check.update({ where: { id: checkId }, data: { status: 'running', startedAt: new Date() } });
  const brand = await db().brand.findUnique({ where: { id: check.brandId } });
  if (!brand) return; // the business was deleted while the check waited

  const [tracked, prompts] = await Promise.all([
    trackedBrands(brand.id),
    db().prompt.findMany({ where: { brandId: brand.id }, orderBy: { createdAt: 'asc' }, take: MAX_PROMPTS }),
  ]);
  // Sample office only: the same labelled fact sheet as the phone booth (see sampleOffice.js).
  const hint = brand.sample ? DEMO_HINT : null;
  let done = 0;
  let failed = 0;
  let failedInARow = 0;
  let lastError = null;

  outer: for (const prompt of prompts) {
    for (const engine of check.engines) {
      for (let i = 0; i < RUNS_PER_PROMPT; i += 1) {
        const startedAt = Date.now();
        try {
          const result = await askEngine({ engine, prompt: prompt.text, hint, signal: AbortSignal.timeout(CALL_TIMEOUT_MS) });
          const analysis = analyzeAnswer(result.answer, tracked);
          await saveRun({
            brandId: brand.id,
            source: 'weekly',
            engine,
            model: hint ? `${result.model} · ${DEMO_HINT_TAG}` : result.model,
            prompt: prompt.text,
            answer: result.answer,
            status: result.status,
            mentioned: analysis.mentioned,
            position: analysis.position,
            recommended: analysis.recommended,
            mentions: analysis.mentions,
            citations: result.citations || [],
            durationMs: Date.now() - startedAt,
          });
          done += 1;
          failedInARow = 0;
        } catch (err) {
          failed += 1;
          failedInARow += 1;
          lastError = engineError(err).message;
        }
        await db().check.update({ where: { id: check.id }, data: { runsDone: done, runsFailed: failed } });
        if (failedInARow >= GIVE_UP_AFTER && done === 0) break outer;
        if (PAUSE_MS[engine]) await sleep(PAUSE_MS[engine]);
      }
    }
  }

  const finished = await db().check.update({
    where: { id: check.id },
    data: { status: done ? 'done' : 'failed', finishedAt: new Date(), error: failed ? lastError : null },
  });
  console.log(`Weekly check for ${brand.shortName}: ${done} answers saved, ${failed} failed.`);

  // The briefing email goes out only when there is something new to read.
  if (!done) return;
  try {
    const sent = await sendBriefingEmail(brand, finished);
    if (sent) await db().check.update({ where: { id: check.id }, data: { emailedAt: new Date() } });
  } catch (err) {
    console.error(`Briefing email for ${brand.shortName} failed:`, err.message);
  }
}

// The latest checks of one business, newest first (GET /api/brands/:brandId/checks).
export function listChecks(brandId) {
  return db().check.findMany({ where: { brandId }, orderBy: { startedAt: 'desc' }, take: 5 });
}

// At start-up: a check that was queued or running when the server stopped will never finish.
export async function closeInterruptedChecks() {
  const { count } = await db().check.updateMany({
    where: { status: { in: ACTIVE } },
    data: { status: 'failed', finishedAt: new Date(), error: 'The server restarted during this check. Start it again.' },
  });
  if (count) console.log(`Closed ${count} check(s) interrupted by a restart.`);
}
