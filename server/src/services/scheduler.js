// ============================================================================
// SCHEDULER: starts every business's weekly check on Monday morning.
// ============================================================================
// A plain timer inside the API process, no extra service to run: every 10 minutes it looks
// for businesses that have not had their scheduled check since the last Monday 07:00
// (server time) and puts one in the queue (services/weeklyCheck.js). If the server was off
// on Monday, the check simply starts when it comes back.
//
// Settings (server/.env):
//   WEEKLY_CHECKS=off       turn the timer off (checks can still be started by hand)
//   WEEKLY_CHECK_DAY=1      0 = Sunday ... 6 = Saturday
//   WEEKLY_CHECK_HOUR=7     0 to 23, server time
// Sample offices (made-up demo data) are never checked on a schedule.
import { db } from '../db.js';
import { startCheck } from './weeklyCheck.js';

const TICK_MS = 10 * 60_000;
const DAY = Number(process.env.WEEKLY_CHECK_DAY ?? 1);
const HOUR = Number(process.env.WEEKLY_CHECK_HOUR ?? 7);
const warned = new Set(); // "brand:slot" already logged, so a failure is logged once a week

// The most recent scheduled moment at or before `now` (e.g. last Monday 07:00).
export function lastSlot(now = new Date()) {
  const slot = new Date(now);
  slot.setHours(HOUR, 0, 0, 0);
  slot.setDate(slot.getDate() - ((slot.getDay() - DAY + 7) % 7));
  if (slot > now) slot.setDate(slot.getDate() - 7);
  return slot;
}

// Runs every 10 minutes: queues a check for each business that is due.
async function tick() {
  const slot = lastSlot();
  // Real businesses with at least one question and no scheduled check since the slot.
  const due = await db().brand.findMany({
    where: {
      sample: false,
      prompts: { some: {} },
      checks: { none: { trigger: 'schedule', startedAt: { gte: slot } } },
    },
  });
  for (const brand of due) {
    try {
      await startCheck(brand, 'schedule');
      console.log(`Scheduled weekly check queued for ${brand.shortName}.`);
    } catch (err) {
      const key = `${brand.id}:${slot.toISOString()}`;
      if (!warned.has(key)) console.log(`Weekly check for ${brand.shortName} not started: ${err.message}`);
      warned.add(key);
    }
  }
}

// Called once by index.js after the server starts listening.
export function startScheduler() {
  if (process.env.WEEKLY_CHECKS === 'off') {
    console.log('Weekly checks: off (WEEKLY_CHECKS=off).');
    return;
  }
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  console.log(`Weekly checks: every ${days[DAY] ?? 'Monday'} at ${String(HOUR).padStart(2, '0')}:00 (server time).`);
  const run = () => tick().catch((err) => console.error('Scheduler:', err.message));
  run();
  setInterval(run, TICK_MS).unref(); // unref: the timer never keeps the process alive alone
}
