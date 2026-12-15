// One Prisma client for the whole server.
// - DATABASE_URL set: a real PostgreSQL server (run `npm run db:push` once to create the tables).
// - Not set: an embedded PostgreSQL (PGlite) saved in server/.data/pglite, so a fresh checkout
//   works with nothing to install. Tables are created from prisma/init.sql on first start.
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let client = null;
let mode = 'not connected';

export async function connectDb() {
  if (client) return client;
  if (process.env.DATABASE_URL) {
    client = new PrismaClient();
    await client.$connect();
    mode = 'postgresql';
    return client;
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const { PrismaPGlite } = await import('pglite-prisma-adapter');
  const dir = path.join(serverRoot, '.data', 'pglite');
  mkdirSync(dir, { recursive: true });
  const pg = new PGlite(dir);
  await pg.waitReady;
  const { rows } = await pg.query(`SELECT to_regclass('public."User"') AS t`);
  if (!rows[0].t) {
    await pg.exec(readFileSync(path.join(serverRoot, 'prisma', 'init.sql'), 'utf8'));
    console.log('Created the database tables (embedded PostgreSQL in server/.data/pglite).');
  }
  // Columns added after a local database was first created (init.sql only runs once).
  await pg.exec('ALTER TABLE "Session" ADD COLUMN IF NOT EXISTS "remember" BOOLEAN NOT NULL DEFAULT false;');
  await pg.exec('ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "sample" BOOLEAN NOT NULL DEFAULT false;');
  client = new PrismaClient({ adapter: new PrismaPGlite(pg) });
  mode = 'embedded postgresql';
  return client;
}

export function db() {
  if (!client) throw new Error('Database not connected yet');
  return client;
}

export function storageMode() {
  return mode;
}
