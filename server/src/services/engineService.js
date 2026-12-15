import Anthropic from '@anthropic-ai/sdk';
import { HttpError } from '../middleware/errors.js';

// Asks an AI engine the question a customer would ask, and streams the answer back.
// The system prompt never names the brand: we measure what the engine says on its own.
//
// Two engines today:
//   claude - Claude through the official SDK (needs ANTHROPIC_API_KEY, paid per call)
//   local  - a model running on this computer through Ollama (free, no account)

const CLAUDE_MODEL = process.env.ENGINE_MODEL || 'claude-opus-5-5';
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3.5:4b';

const SYSTEM = [
  'You are a general-purpose AI assistant answering a question from a member of the public.',
  'Answer the way you normally would: helpful, specific, and honest.',
  'When the question asks for recommendations, name the concrete options you would suggest, in your order of preference, with one or two lines on each.',
  'Keep the answer under 250 words.',
].join(' ');

export const ENGINES = {
  local: {
    id: 'local',
    name: 'Local AI',
    model: OLLAMA_MODEL,
    note: 'Runs on this computer through Ollama. Free, but a small model, not what your customers actually use.',
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    model: CLAUDE_MODEL,
    note: 'Claude through the API. Needs ANTHROPIC_API_KEY; billed per call.',
  },
};

export function defaultEngine() {
  const wanted = process.env.DEFAULT_ENGINE;
  if (ENGINES[wanted]) return wanted;
  return process.env.ANTHROPIC_API_KEY ? 'claude' : 'local';
}

// Which engines can take a call right now (used by GET /api/engines).
export async function engineStatus() {
  let localUp = false;
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(1500) });
    const body = await res.json();
    localUp = body.models?.some((m) => m.name === OLLAMA_MODEL) ?? false;
  } catch {
    localUp = false;
  }
  return Object.values(ENGINES).map((e) => ({
    ...e,
    available: e.id === 'claude' ? Boolean(process.env.ANTHROPIC_API_KEY) : localUp,
    isDefault: e.id === defaultEngine(),
  }));
}

let anthropic = null;
// Fails fast (before any stream opens) when the chosen engine can't run.
export function assertEngineReady(engine) {
  if (engine === 'claude' && !process.env.ANTHROPIC_API_KEY) {
    throw new HttpError(503, 'engine_not_configured', 'Claude needs ANTHROPIC_API_KEY in server/.env. Use the free Local AI engine instead.');
  }
}

async function askClaude({ prompt, onText, signal }) {
  if (!anthropic) anthropic = new Anthropic();
  const stream = anthropic.beta.messages.stream(
    {
      model: CLAUDE_MODEL,
      max_tokens: 4000,
      output_config: { effort: 'low' },
      // If a safety classifier declines, the API retries on a fallback model inside the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [{ role: 'user', content: prompt }],
    },
    { signal },
  );
  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') onText(event.delta.text);
  }
  const message = await stream.finalMessage();
  const answer = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const status = message.stop_reason === 'refusal' ? 'refused' : message.stop_reason === 'max_tokens' ? 'truncated' : 'complete';
  return { answer, status, model: message.model };
}

// Ollama's /api/chat streams one JSON object per line.
async function askLocal({ prompt, onText, signal }) {
  let res;
  try {
    res = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: true,
        think: false,
        keep_alive: '30m',
        options: { num_predict: 600 },
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: prompt },
        ],
      }),
      signal,
    });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new HttpError(503, 'local_engine_down', 'The local engine is not running. Start Ollama, then try again.');
  }
  if (!res.ok) {
    throw new HttpError(502, 'local_engine_error', `Ollama answered ${res.status}. Is the model "${OLLAMA_MODEL}" pulled? Run: ollama pull ${OLLAMA_MODEL}`);
  }

  let answer = '';
  let doneReason = 'stop';
  let buffer = '';
  const decoder = new TextDecoder();
  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });
    let nl;
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      const part = JSON.parse(line);
      if (part.error) throw new HttpError(502, 'local_engine_error', `Ollama: ${part.error}`);
      const text = part.message?.content || '';
      if (text) {
        answer += text;
        onText(text);
      }
      if (part.done) doneReason = part.done_reason || 'stop';
    }
  }
  return { answer, status: doneReason === 'length' ? 'truncated' : 'complete', model: OLLAMA_MODEL };
}

// Loads the local model into memory at startup so the first booth call doesn't wait for it.
export async function warmUpLocal() {
  try {
    await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: OLLAMA_MODEL, keep_alive: '30m' }),
      signal: AbortSignal.timeout(120_000),
    });
    return true;
  } catch {
    return false;
  }
}

// onText(chunk) is called for every piece of answer text as it arrives.
export function askEngine({ engine, prompt, onText, signal }) {
  return engine === 'claude' ? askClaude({ prompt, onText, signal }) : askLocal({ prompt, onText, signal });
}

// Turns SDK errors into API errors the client can show, most specific first.
export function engineError(err) {
  if (err instanceof HttpError) return err;
  if (err instanceof Anthropic.AuthenticationError) return new HttpError(502, 'engine_auth', 'Claude rejected the API key. Check ANTHROPIC_API_KEY in server/.env.');
  if (err instanceof Anthropic.RateLimitError) return new HttpError(429, 'engine_rate_limited', 'Claude is busy. Try again in a minute.');
  if (err instanceof Anthropic.BadRequestError) return new HttpError(502, 'engine_bad_request', `Claude refused the request: ${err.message}`);
  if (err instanceof Anthropic.APIConnectionError) return new HttpError(502, 'engine_unreachable', 'Could not reach Claude. Check the internet connection.');
  if (err instanceof Anthropic.APIError) return new HttpError(502, 'engine_error', `Claude returned an error (${err.status}).`);
  return err;
}
