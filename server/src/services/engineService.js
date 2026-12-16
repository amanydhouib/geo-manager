// ============================================================================
// AI ENGINES: the only file that talks to an AI model.
// ============================================================================
// Asks an AI engine the question a customer would ask, and streams the answer back.
// Used by two callers:
//   - the live phone booth (controllers/runsController.js), streaming to the browser;
//   - the weekly checks (services/weeklyCheck.js), in the background.
//
// The system prompt never names the brand: we measure what the engine says on its own.
// One labelled exception: in the SMU sample office the caller passes a demo `hint` (a fact
// sheet about SMU), and those runs are tagged "demo hint" so nobody mistakes them for a measurement.
//
// Three engines, all free or with a free option:
//   local  - a model running on this computer through Ollama (free, no account)
//   gemini - Google Gemini through its REST API (free tier; needs GEMINI_API_KEY). It searches
//            Google before answering (Google Search grounding), like the live assistants do,
//            and tells us which pages it used. GEMINI_SEARCH=off answers from memory only.
//   claude - Claude through the official SDK (needs ANTHROPIC_API_KEY, paid per call)
// ChatGPT, Perplexity, Google AI Overviews and Copilot are not connected (see README):
// the first two need paid keys, the last two have no public API.
//
// To add an engine: write an ask<Name>() that returns { answer, status, model, citations }, add it to
// ENGINES and to ASK below, and say in engineStatus() when it is available.
import Anthropic from '@anthropic-ai/sdk';
import { HttpError } from '../middleware/errors.js';

const CLAUDE_MODEL = process.env.ENGINE_MODEL || 'claude-opus-5-5';
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3.5:4b';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const GEMINI_SEARCH = process.env.GEMINI_SEARCH !== 'off';

const SYSTEM = [
  'You are a general-purpose AI assistant answering a question from a member of the public.',
  'Answer the way you normally would: helpful, specific, and honest.',
  'When the question asks for recommendations, give a numbered list of 3 to 5 concrete options, in your order of preference, one short line each.',
  'Be brief: under 120 words, no introduction, no closing advice.',
].join(' ');

export const ENGINES = {
  local: {
    id: 'local',
    name: 'Local AI',
    model: OLLAMA_MODEL,
    note: 'Runs on this computer through Ollama. Free, but a small model, not what your customers actually use.',
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    model: GEMINI_MODEL,
    note: GEMINI_SEARCH
      ? 'Google Gemini through the API, searching Google before it answers. Needs GEMINI_API_KEY; the free tier is enough for a demo.'
      : 'Google Gemini through the API, answering from memory (GEMINI_SEARCH=off). Needs GEMINI_API_KEY.',
    search: GEMINI_SEARCH,
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    model: CLAUDE_MODEL,
    note: 'Claude through the API. Needs ANTHROPIC_API_KEY; billed per call.',
  },
};

// Engines that need a key, and the key's name in server/.env.
const KEYS = { claude: 'ANTHROPIC_API_KEY', gemini: 'GEMINI_API_KEY' };
// true when the engine needs no key (local) or its key is in .env.
const hasKey = (engine) => !KEYS[engine] || Boolean(process.env[KEYS[engine]]);

// The engine the booth picks first: DEFAULT_ENGINE, else Claude if its key is set, else the local model.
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
    available: e.id === 'local' ? localUp : hasKey(e.id),
    isDefault: e.id === defaultEngine(),
  }));
}

let anthropic = null;
// Fails fast (before any stream opens) when the chosen engine can't run.
export function assertEngineReady(engine) {
  if (!hasKey(engine)) {
    throw new HttpError(503, 'engine_not_configured', `${ENGINES[engine].name} needs ${KEYS[engine]} in server/.env. Use the free Local AI engine instead.`);
  }
}

// Claude through the official SDK, streamed. effort "low" keeps answers quick and cheap.
async function askClaude({ prompt, system, onText, signal }) {
  if (!anthropic) anthropic = new Anthropic();
  const stream = anthropic.beta.messages.stream(
    {
      model: CLAUDE_MODEL,
      max_tokens: 1000,
      output_config: { effort: 'low' },
      // If a safety classifier declines, the API retries on a fallback model inside the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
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
  return { answer, status, model: message.model, citations: [] };
}

// Ollama's /api/chat streams one JSON object per line.
async function askLocal({ prompt, system, onText, signal }) {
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
        options: { num_predict: 300 },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
      }),
      signal,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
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
  return { answer, status: doneReason === 'length' ? 'truncated' : 'complete', model: OLLAMA_MODEL, citations: [] };
}

// Gemini's streamGenerateContent with alt=sse sends Server-Sent Events: one "data: {json}" line
// per chunk, each with candidates[0].content.parts[].text. Plain fetch, no SDK to install.
// With search on, we add the google_search tool: Gemini runs Google searches itself, and the
// last chunks carry groundingMetadata.groundingChunks[].web = { uri, title } for every page it
// used. The uri is a Google redirect link; the title is the site's domain (e.g. "smu.tn").
async function askGemini({ prompt, system, onText, signal }) {
  let res;
  try {
    res = await fetch(`${GEMINI_URL}/${encodeURIComponent(GEMINI_MODEL)}:streamGenerateContent?alt=sse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        // No hidden "thinking" tokens: short, direct answers like the other engines.
        generationConfig: { maxOutputTokens: 400, thinkingConfig: { thinkingBudget: 0 } },
        ...(GEMINI_SEARCH ? { tools: [{ google_search: {} }] } : {}),
      }),
      signal,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new HttpError(502, 'engine_unreachable', 'Could not reach Gemini. Check the internet connection.');
  }
  if (res.status === 400 || res.status === 403) throw new HttpError(502, 'engine_auth', 'Gemini rejected the request. Check GEMINI_API_KEY and GEMINI_MODEL in server/.env.');
  if (res.status === 429) throw new HttpError(429, 'engine_rate_limited', 'Gemini free tier limit reached. Try again in a minute.');
  if (!res.ok) throw new HttpError(502, 'engine_error', `Gemini returned an error (${res.status}).`);

  let answer = '';
  let finish = 'STOP';
  const citations = new Map(); // uri -> { title, uri }, so a page used twice is listed once
  let buffer = '';
  const decoder = new TextDecoder();
  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });
    let nl;
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line.startsWith('data:')) continue;
      const part = JSON.parse(line.slice(5));
      const candidate = part.candidates?.[0];
      const text = (candidate?.content?.parts || []).map((p) => p.text || '').join('');
      if (text) {
        answer += text;
        onText(text);
      }
      if (candidate?.finishReason) finish = candidate.finishReason;
      for (const c of candidate?.groundingMetadata?.groundingChunks || []) {
        if (c.web?.uri) citations.set(c.web.uri, { title: String(c.web.title || '').slice(0, 200), uri: c.web.uri.slice(0, 2000) });
      }
    }
  }
  const status = finish === 'MAX_TOKENS' ? 'truncated' : ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST'].includes(finish) ? 'refused' : 'complete';
  return { answer, status, model: GEMINI_SEARCH ? `${GEMINI_MODEL} · web search` : GEMINI_MODEL, citations: [...citations.values()].slice(0, 20) };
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

// Engine id -> the function that asks it.
const ASK = { local: askLocal, gemini: askGemini, claude: askClaude };

// The one entry point the rest of the server uses: asks the chosen engine with our system prompt
// (plus the demo hint in the sample office). onText receives each piece of the answer as it
// streams; the promise resolves with { answer, status, model, citations } (status: complete,
// truncated or refused; citations: the pages a searching engine used, [] for the others).
export function askEngine({ engine, prompt, onText = () => {}, signal, hint }) {
  const system = hint ? `${SYSTEM}\n\n${hint}` : SYSTEM;
  return ASK[engine]({ prompt, system, onText, signal });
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
