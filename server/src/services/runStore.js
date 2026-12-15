// Stores every run in the database (embedded or real PostgreSQL, see db.js).
import { db } from '../db.js';

// Saves one engine answer and what was found in it (a Run).
export async function saveRun(run) {
  return db().run.create({ data: run });
}

// The latest runs of one business, newest first (the booth's call history).
export async function listRuns(brandId, limit = 20) {
  return db().run.findMany({ where: { brandId }, orderBy: { createdAt: 'desc' }, take: limit });
}
