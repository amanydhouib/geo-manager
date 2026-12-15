// Look inside the local database (the embedded PostgreSQL in server/.data/pglite).
//   npm run db:show            -> every table with its row count
//   npm run db:show -- User    -> the latest 20 rows of one table
//   npm run db:show -- sql "SELECT name, domain FROM \"Brand\""   -> any read-only query
// Safe while the server runs: it reads a copy of the data folder, never the live files.
// Secrets are hidden: password hashes, session ids and verification codes print as "(hidden)".
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const live = path.join(serverRoot, '.data', 'pglite');
const TABLES = ['User', 'Session', 'Brand', 'Membership', 'Invite', 'Competitor', 'Prompt', 'Action', 'Run'];
const HIDDEN = new Set(['passwordHash', 'verifyToken']);

if (process.env.DATABASE_URL) {
  console.log('DATABASE_URL is set, so the server uses a real PostgreSQL server.');
  console.log('Browse it with:  npx prisma studio   (run inside the server folder)');
  process.exit(0);
}
if (!existsSync(live)) {
  console.log('No local database yet. Start the app once (npm --prefix site run dev) and sign up.');
  process.exit(0);
}

const copy = mkdtempSync(path.join(tmpdir(), 'geo-db-'));
cpSync(live, copy, { recursive: true });
const db = new PGlite(copy);

// Makes one row safe and short to print: secrets become "(hidden)", dates and long text are trimmed.
function clean(row, table) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (HIDDEN.has(k) || (table === 'Session' && k === 'id')) out[k] = '(hidden)';
    else if (v instanceof Date) out[k] = v.toISOString().replace('T', ' ').slice(0, 16);
    else if (typeof v === 'string' && v.length > 60) out[k] = `${v.slice(0, 57)}...`;
    else if (v !== null && typeof v === 'object') out[k] = JSON.stringify(v).slice(0, 60);
    else out[k] = v;
  }
  return out;
}

try {
  const [arg, query] = process.argv.slice(2);
  if (!arg) {
    const rows = [];
    for (const t of TABLES) {
      const { rows: r } = await db.query(`SELECT count(*)::int AS n FROM "${t}"`);
      rows.push({ table: t, rows: r[0].n });
    }
    console.table(rows);
    console.log('Show one table:  npm --prefix server run db:show -- Brand');
  } else if (arg === 'sql') {
    if (!/^\s*(select|with)\b/i.test(query || '')) throw new Error('Only SELECT queries are allowed here.');
    const { rows } = await db.query(query);
    console.table(rows.map((r) => clean(r, '')));
  } else {
    const table = TABLES.find((t) => t.toLowerCase() === arg.toLowerCase());
    if (!table) throw new Error(`Unknown table "${arg}". Tables: ${TABLES.join(', ')}`);
    const { rows } = await db.query(`SELECT * FROM "${table}" ORDER BY "createdAt" DESC NULLS LAST LIMIT 20`);
    if (!rows.length) console.log(`${table} is empty.`);
    else console.table(rows.map((r) => clean(r, table)));
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await db.close();
  rmSync(copy, { recursive: true, force: true });
}
