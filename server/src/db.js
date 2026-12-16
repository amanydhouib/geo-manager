// ============================================================================
// DATABASE: one Prisma client for the whole server.
// ============================================================================
// The tables are described once, in prisma/schema.prisma. Two ways to run them:
// - DATABASE_URL set: a real PostgreSQL server (local Docker, Render, Neon...).
//   Create or update the tables with `npm run db:push`.
// - Not set: an embedded PostgreSQL (PGlite, PostgreSQL compiled to WebAssembly) saved in
//   server/.data/pglite, so a fresh checkout works with nothing to install. Tables are
//   created from prisma/init.sql on first start (regenerate it with `npm run db:sql`).
// Code never writes SQL by hand: services call db().<model>.findMany/create/update...
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Every statement is safe to run again (IF NOT EXISTS), so it runs on each start.
const UPGRADES = `
ALTER TABLE "Session" ADD COLUMN IF NOT EXISTS "remember" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "sample" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Run" ADD COLUMN IF NOT EXISTS "source" TEXT NOT NULL DEFAULT 'booth';
ALTER TABLE "Run" ADD COLUMN IF NOT EXISTS "citations" JSONB NOT NULL DEFAULT '[]';
UPDATE "Run" SET "source" = 'sample' WHERE "model" = 'sample data' AND "source" = 'booth';
CREATE TABLE IF NOT EXISTS "Check" (
  "id" TEXT NOT NULL, "brandId" TEXT NOT NULL, "trigger" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'queued', "engines" JSONB NOT NULL DEFAULT '[]',
  "runsPlanned" INTEGER NOT NULL DEFAULT 0, "runsDone" INTEGER NOT NULL DEFAULT 0,
  "runsFailed" INTEGER NOT NULL DEFAULT 0, "error" TEXT, "emailedAt" TIMESTAMP(3),
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "finishedAt" TIMESTAMP(3),
  CONSTRAINT "Check_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Check_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Check_brandId_startedAt_idx" ON "Check"("brandId", "startedAt");
CREATE TABLE IF NOT EXISTS "NewsletterSubscriber" (
  "id" TEXT NOT NULL, "email" TEXT NOT NULL, "source" TEXT NOT NULL DEFAULT 'site',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "NewsletterSubscriber_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "NewsletterSubscriber_email_key" ON "NewsletterSubscriber"("email");
`;
let client = null;
let mode = 'not connected';

// Opens the database once at start-up (called by index.js) and returns the Prisma client.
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
  // init.sql only runs once, so a local database made before a schema change is upgraded here.
  // (A real PostgreSQL server is upgraded with `npm run db:push` instead.)
  await pg.exec(UPGRADES);
  client = new PrismaClient({ adapter: new PrismaPGlite(pg) });
  mode = 'embedded postgresql';
  return client;
}

// The Prisma client for every query: db().user.findUnique(...), db().run.create(...)...
export function db() {
  if (!client) throw new Error('Database not connected yet');
  return client;
}

// "postgresql" or "embedded postgresql", shown by GET /api/health.
export function storageMode() {
  return mode;
}
