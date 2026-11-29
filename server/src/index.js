import express from 'express';
import authRouter from './routes/auth.js';
import brandsRouter from './routes/brands.js';
import { connectDb, storageMode } from './db.js';
import { notFound, errorHandler } from './middleware/errors.js';
import { securityHeaders, sameOriginWrites } from './middleware/security.js';
import { loadSession } from './middleware/auth.js';
import { listEngines } from './controllers/runsController.js';
import { defaultEngine, warmUpLocal } from './services/engineService.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', process.env.TRUST_PROXY);
app.use(securityHeaders);
app.use(express.json({ limit: '16kb' }));
app.use(sameOriginWrites);
app.use(loadSession);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, defaultEngine: defaultEngine(), storage: storageMode() });
});
app.get('/api/engines', listEngines);
app.use('/api', authRouter);
app.use('/api/brands', brandsRouter);

app.use(notFound);
app.use(errorHandler);

await connectDb();
app.listen(PORT, () => {
  console.log(`GEO Manager API on http://localhost:${PORT} (database: ${storageMode()})`);
  console.log(`Phone booth default engine: ${defaultEngine()}`);
  warmUpLocal().then((ok) => console.log(ok ? 'Local model loaded and ready.' : 'Local model not loaded (is Ollama running?).'));
});
