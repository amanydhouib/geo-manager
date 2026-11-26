// Stores every run. PostgreSQL through Prisma when DATABASE_URL is set; otherwise an
// in-memory list so the booth still works in a fresh checkout (runs are lost on restart).

let prisma = null;
const memory = [];

async function db() {
  if (!process.env.DATABASE_URL) return null;
  if (!prisma) {
    const { PrismaClient } = await import('@prisma/client');
    prisma = new PrismaClient();
  }
  return prisma;
}

export function storageMode() {
  return process.env.DATABASE_URL ? 'postgresql' : 'memory';
}

export async function saveRun(run) {
  const client = await db();
  if (!client) {
    const saved = { id: `run_${Date.now().toString(36)}`, createdAt: new Date().toISOString(), ...run };
    memory.unshift(saved);
    memory.length = Math.min(memory.length, 200);
    return saved;
  }
  return client.run.create({ data: run });
}

export async function listRuns(brandId, limit = 20) {
  const client = await db();
  if (!client) return memory.filter((r) => r.brandId === brandId).slice(0, limit);
  return client.run.findMany({ where: { brandId }, orderBy: { createdAt: 'desc' }, take: limit });
}
