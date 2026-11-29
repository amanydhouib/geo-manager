// Stores every run in the database (embedded or real PostgreSQL, see db.js).
import { db } from '../db.js';

export async function saveRun(run) {
  return db().run.create({ data: run });
}

export async function listRuns(brandId, limit = 20) {
  return db().run.findMany({ where: { brandId }, orderBy: { createdAt: 'desc' }, take: limit });
}
