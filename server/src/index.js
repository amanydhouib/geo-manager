import express from 'express';
import runsRouter from './routes/runs.js';
import { notFound, errorHandler } from './middleware/errors.js';
import { storageMode } from './services/runStore.js';
import { listEngines } from './controllers/runsController.js';
import { defaultEngine, warmUpLocal } from './services/engineService.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    defaultEngine: defaultEngine(),
    storage: storageMode(),
  });
});

app.get('/api/engines', listEngines);
app.use('/api/brands/:brandId/runs', runsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`GEO Manager API on http://localhost:${PORT} (runs stored in ${storageMode()})`);
  console.log(`Phone booth default engine: ${defaultEngine()}`);
  warmUpLocal().then((ok) => console.log(ok ? 'Local model loaded and ready.' : 'Local model not loaded (is Ollama running?).'));
});
