// ============================================================================
// BACKEND ENTRY POINT: the Express API on http://localhost:4000
// ============================================================================
// How a request travels through the server:
//
//   browser ──> middleware (security headers, JSON body, origin check, who is signed in)
//           ──> routes/       which URL? (auth.js, brands.js, public.js)
//           ──> controllers/  read the request, validate it, send the answer
//           ──> services/     the real work: scoring, engines, weekly checks, email
//           ──> db.js         Prisma ──> PostgreSQL (embedded, or a real server)
//
// Background work started here (not tied to any request):
//   - services/scheduler.js   starts each business's weekly check on Monday morning
//   - services/weeklyCheck.js the queue that asks the engines, one check at a time
import express from 'express';
import authRouter from './routes/auth.js';
import brandsRouter from './routes/brands.js';
import publicRouter from './routes/public.js';
import { connectDb, storageMode } from './db.js';
import { notFound, errorHandler } from './middleware/errors.js';
import { securityHeaders, sameOriginWrites } from './middleware/security.js';
import { loadSession } from './middleware/auth.js';
import { listEngines } from './controllers/runsController.js';
import { defaultEngine, warmUpLocal } from './services/engineService.js';
import { mailMode } from './services/emailService.js';
import { closeInterruptedChecks } from './services/weeklyCheck.js';
import { startScheduler } from './services/scheduler.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// 1. Middleware: runs on every request, in this order.
app.disable('x-powered-by'); // don't advertise the framework
if (process.env.TRUST_PROXY) app.set('trust proxy', process.env.TRUST_PROXY);
app.use(securityHeaders); // nosniff, no framing, no caching of API answers
app.use(express.json({ limit: '16kb' })); // parse JSON bodies, refuse big ones
app.use(sameOriginWrites); // CSRF guard: changes only from our own pages, JSON only
app.use(loadSession); // reads the session cookie -> req.user (or null)

// 2. Routes.
app.get('/api/health', (req, res) => {
  res.json({ ok: true, defaultEngine: defaultEngine(), storage: storageMode(), email: mailMode() });
});
app.get('/api/engines', listEngines);
app.use('/api', publicRouter); // the website: content and newsletter
app.use('/api', authRouter); // sign up, sign in, session
app.use('/api/brands', brandsRouter); // everything inside one business's office

// 3. Anything else: a JSON 404, and every error as { error: { code, message } }.
app.use(notFound);
app.use(errorHandler);

// 4. Start: database first, then listen, then the background work.
await connectDb();
await closeInterruptedChecks();
app.listen(PORT, () => {
  console.log(`GEO Manager API on http://localhost:${PORT} (database: ${storageMode()}, email: ${mailMode()})`);
  console.log(`Phone booth default engine: ${defaultEngine()}`);
  startScheduler();
  warmUpLocal().then((ok) => console.log(ok ? 'Local model loaded and ready.' : 'Local model not loaded (is Ollama running?).'));
});
