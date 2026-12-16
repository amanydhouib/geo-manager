import { HttpError } from '../middleware/errors.js';
import { trackedBrands } from '../services/brandService.js';
import { analyzeAnswer } from '../services/mentionService.js';
import { askEngine, assertEngineReady, defaultEngine, engineError, engineStatus, ENGINES } from '../services/engineService.js';
import * as store from '../services/runStore.js';
import { DEMO_HINT, DEMO_HINT_TAG } from '../services/sampleOffice.js';

// requireMember has already checked the caller belongs to this business (req.brand).
async function brandsFor(brandId) {
  const brands = await trackedBrands(brandId);
  if (!brands) throw new HttpError(404, 'brand_not_found', 'No business found.');
  return brands;
}

// Checks the request body: a question of 3 to 300 characters and a known engine (default if none).
function validate(body) {
  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
  if (prompt.length < 3 || prompt.length > 300) {
    throw new HttpError(400, 'invalid_prompt', 'Ask a question between 3 and 300 characters.');
  }
  const engine = body.engine || defaultEngine();
  if (!ENGINES[engine]) throw new HttpError(400, 'invalid_engine', `Unknown engine "${engine}".`);
  return { prompt, engine };
}

// GET /api/engines
export async function listEngines(req, res) {
  res.json(await engineStatus());
}

// GET /api/brands/:brandId/runs
export async function listRuns(req, res) {
  res.json(await store.listRuns(req.brand.id));
}

// POST /api/brands/:brandId/runs  — streams Server-Sent Events:
//   start {engine, model, brands}  ->  delta {text}*  ->  done {run, analysis}  |  error {error}
export async function createRun(req, res) {
  const brandId = req.brand.id;
  const brands = await brandsFor(brandId);
  const { prompt, engine } = validate(req.body);
  assertEngineReady(engine); // fails fast with a JSON 503 before the stream opens

  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  const abort = new AbortController();
  res.on('close', () => abort.abort());
  const startedAt = Date.now();
  // Sample office only: the engine gets a fact sheet about SMU, and the run says so.
  const hint = req.brand.sample ? DEMO_HINT : null;
  const tag = (model) => (hint ? `${model} · ${DEMO_HINT_TAG}` : model);

  send('start', {
    engine: ENGINES[engine].name,
    model: tag(ENGINES[engine].model),
    brands: brands.map(({ id, name, isBrand, aliases }) => ({ id, name, isBrand, aliases })),
  });

  try {
    const result = await askEngine({ engine, prompt, hint, signal: abort.signal, onText: (text) => send('delta', { text }) });
    const analysis = analyzeAnswer(result.answer, brands);
    const run = await store.saveRun({
      brandId,
      source: 'booth',
      engine,
      model: tag(result.model),
      prompt,
      answer: result.answer,
      status: result.status,
      mentioned: analysis.mentioned,
      position: analysis.position,
      recommended: analysis.recommended,
      mentions: analysis.mentions,
      citations: result.citations || [],
      durationMs: Date.now() - startedAt,
    });
    send('done', { run, analysis });
  } catch (err) {
    if (abort.signal.aborted) return;
    const e = engineError(err);
    const expected = e instanceof HttpError;
    if (!expected) console.error(err);
    send('error', {
      error: expected ? { code: e.code, message: e.message } : { code: 'internal_error', message: 'Something went wrong on the server.' },
    });
  } finally {
    res.end();
  }
}
