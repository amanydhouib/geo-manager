# How GEO Manager is built

A guide to the code for anyone who has to explain it: what each part does, how a request
travels, where the data lives, how the AI part works, and why things were done this way.
To install and run it, see the [README](../README.md).

---

## 1. The product in one paragraph

People now ask ChatGPT, Gemini or Claude "what is the best university in Tunis?" instead of
searching Google. **GEO Manager** (GEO = Generative Engine Optimization) asks those AI engines
the questions a business's customers ask, reads every answer, and works out how often the
business is named, in what position, and who is named instead. Then it acts like a manager:
a weekly briefing, a prioritized task list, and a follow-up on whether the tasks helped.

---

## 2. The big picture

Three programs run on this computer, plus the database and the AI engines:

```mermaid
flowchart LR
  subgraph Browser
    SITE["Website<br/>site/ · :5174"]
    APP["The app: 3D office<br/>client/ · :5173"]
  end
  subgraph "API · server/ · :4000"
    ROUTES["routes/"] --> CTRL["controllers/"] --> SVC["services/"]
    SCHED["scheduler.js<br/>(Monday 07:00)"] --> QUEUE["weeklyCheck.js<br/>(queue)"]
  end
  SITE -- "/api (Vite proxy)" --> ROUTES
  APP -- "/api (Vite proxy)" --> ROUTES
  SVC --> DB[("PostgreSQL<br/>Prisma")]
  QUEUE --> DB
  SVC --> AI{{"AI engines<br/>Ollama · Gemini · Claude"}}
  QUEUE --> AI
  QUEUE --> MAIL["emailService.js<br/>SMTP or outbox/"]
```

| Part | Technology | Folder | Job |
|---|---|---|---|
| Website | React, Vite, three.js, GSAP, matter.js | `site/` | Marketing: the 3D desk, the process book, the Gazette, the newsletter |
| App | React, Vite, three.js, Recharts | `client/` | The product: one 3D office per business, seven rooms |
| API | Node.js, Express 5 | `server/src/` | Accounts, access rules, scores, AI calls, weekly checks, email |
| Database | PostgreSQL through Prisma 6 | `server/prisma/` | Every user, business, question, task and AI answer |
| AI | Ollama (local), Gemini API, Claude API | `server/src/services/engineService.js` | Answer the customers' questions |

`npm --prefix site run dev` starts all three (`site/scripts/dev-all.mjs`).
In development each Vite server forwards `/api/...` to port 4000, so the browser only ever talks
to its own address: no CORS setup, and the session cookie just works.

---

## 3. Frontend (`client/` and `site/`)

**Organization.** Same rules in both (AGENTS.md §3):

- **One component per file**, with its own CSS next to it: `components/KpiCard/KpiCard.jsx` + `KpiCard.css`.
  Class names are prefixed by the component (`kpi-card__value`), so styles never collide.
- **Pages** (`pages/`) load data and arrange components; components only display what they get as props.
- **All raw values** (colours, sizes, spacing) live in `styles/tokens.css` as CSS variables.
  The office's four palettes and dark mode only re-point those variables.
- **All server calls** go through one file, `services/api.js`. A component never calls `fetch`.

**Only `useState` and `useEffect`.** This was a constraint of the project. Consequences:
no router (in the app, the camera position *is* the navigation: `focusedId` in `Office.jsx`;
on the website, the URL hash picks Home or About), shared state lives in the nearest common
parent and goes down as props, and every page loads data with the same pattern:

```jsx
useEffect(() => {
  let active = true;                       // ignore answers that arrive after leaving the page
  getBriefing(brand.id)
    .then((res) => { if (active) setData(res); })
    .catch((err) => { if (active) setError(err.message); })
    .finally(() => { if (active) setLoading(false); });
  return () => { active = false; };
}, [brand.id]);
```

Every page shows a loading, an error and an empty state (a new business has no answers yet).

**3D without model files.** The office (`client/src/lib/office*.js`) and the desk
(`site/src/lib/desk*.js`) are built in code from boxes, cylinders and canvas textures. Live
numbers are drawn onto the objects (the memo on the table, the notes on the whiteboard, the TV
chart) with the 2D canvas API. The three.js scene is created inside a `useEffect` and disposed
when the component goes away.

**The seven rooms of the office** (one station = one module, `lib/officeLayout.js`):
table → Briefing, whiteboard → Action plan, TV → Visibility, pegboard → Sources,
calendar → Progress, phone booth → Prompts (live AI calls + weekly check), lounge → Competitors.
Under 768px there is no 3D: `MobileOffice` shows the same rooms as cards.

---

## 4. Backend (`server/src/`)

**Layers.** Each layer has one job, and calls only the layer below it:

| Layer | Example | Job |
|---|---|---|
| `routes/` | `brands.js` | Which URL and method, which guards. No logic. |
| `controllers/` | `officeController.js` | Read and validate the request, send the response. |
| `services/` | `insights.js` | The real work: scoring, AI calls, checks, email. |
| `db.js` + Prisma | `db().run.findMany(...)` | Talk to PostgreSQL. No hand-written SQL. |

**Middleware, in order** (`index.js`): security headers → JSON body (16 KB max) → origin check
for writes (CSRF guard) → load the session (`req.user`). Then, per route: `requireUser`
(signed in?) and `requireMember` (member of *this* business? otherwise 404).

**Errors** always leave the API as `{ "error": { "code": "...", "message": "..." } }` with the right
HTTP status (`middleware/errors.js`). Expected errors are thrown as `HttpError(status, code, message)`;
anything else is logged and hidden behind a generic 500.

**One request, start to end:** `GET /api/brands/abc/briefing`

1. `loadSession` hashes the cookie token, finds the `Session` row → `req.user`.
2. `routes/brands.js` runs `requireMember`: is there a `Membership` for (user, abc)? No → 404. Yes → `req.brand`.
3. `officeController.getBriefing` calls `insights.officeData(req.brand)`.
4. `officeData` loads 8 weeks of `Run` rows, the tasks and the prompts, computes this week vs last week,
   and writes the headline in the manager's voice.
5. JSON goes back; `BriefingPage` renders it, and `officeBoards.js` draws it on the memo in 3D.

---

## 5. Database (`server/prisma/schema.prisma`)

```mermaid
erDiagram
  User ||--o{ Membership : "belongs to"
  Brand ||--o{ Membership : "has team"
  User ||--o{ Session : "signed in on"
  Brand ||--o{ Invite : "invites"
  Brand ||--o{ Competitor : "compared with"
  Brand ||--o{ Prompt : "tracks"
  Brand ||--o{ Action : "tasks"
  Brand ||--o{ Run : "AI answers"
  Brand ||--o{ Check : "weekly checks"
  NewsletterSubscriber
```

- **Many-to-many** between users and businesses through `Membership` (role `owner` or `member`).
- **`Run` is the heart of it**: one question asked to one engine at one time, with the full answer
  and what was found in it (mentioned? position? recommended?). Answers vary from call to call, so
  scores are never stored: they are **computed from runs** every time. `Run.source` says where it
  came from: `booth` (a live call), `weekly` (a weekly check) or `sample` (demo data).
- **Two ways to run PostgreSQL** (`db.js`): with `DATABASE_URL` it uses a real server; without it,
  **PGlite** (PostgreSQL compiled to WebAssembly) runs inside the API and saves to `server/.data/`.
  A fresh checkout works with nothing to install, and the code is the same in both cases.
- Changing the schema: edit `schema.prisma`, then `npm run db:sql` (embedded) or `npm run db:push` (real server).

---

## 6. The AI part

### 6.1 Asking an engine (`services/engineService.js`)

One function, `askEngine({ engine, prompt, onText })`, hides three very different APIs:

| Engine | How it is called | Streaming format |
|---|---|---|
| `local` | Ollama's HTTP API on this computer | one JSON object per line |
| `gemini` | Google's REST API with `fetch` (no SDK), **with Google Search** | Server-Sent Events |
| `claude` | Anthropic's official SDK | SDK stream events |

The **system prompt never names the business**: we measure what the engine says on its own.
**Web search.** Live assistants often search the web before answering, so Gemini does too: the
request carries the `google_search` tool, Google runs the searches, and the last chunks of the
stream list the pages used (`groundingMetadata`). We save them on the run (`Run.citations`), show
them under the verdict in the booth, and count them on the pegboard (`services/sources.js`) next
to the sources we read from the answer text. `GEMINI_SEARCH=off` answers from memory only.
The local model and Claude answer from memory (`citations: []`).

Answers are kept short (a numbered list of 3 to 5 options). Adding an engine = one `ask<Name>()`
function plus one line in `ENGINES` and `ASK`.

### 6.2 The phone booth: a live call

```mermaid
sequenceDiagram
  participant B as Browser (PromptsPage)
  participant A as API (runsController)
  participant E as Engine
  B->>A: POST /api/brands/:id/runs {prompt, engine}
  A-->>B: event: start {engine, model, tracked brands}
  A->>E: askEngine (streaming)
  loop as words arrive
    E-->>A: text
    A-->>B: event: delta {text}
  end
  A->>A: analyzeAnswer() + save Run
  A-->>B: event: done {run, analysis}
```

The answer is streamed with **Server-Sent Events** so it appears word by word, like in ChatGPT.
The browser highlights the business in amber and competitors underlined while it streams
(`client/src/lib/mentions.js` mirrors the server's detector). Rate-limited to 8 calls a minute.

### 6.3 Reading an answer (`services/mentionService.js`)

For each tracked name and its aliases ("South Mediterranean University", "SMU"):
whole-word match, short all-caps acronyms case-sensitive, longest alias first. The result:
who was **mentioned**, in which **order**, and whether the business was **recommended**
(named inside a list item or in bold, not just in passing).

### 6.4 Scores (`services/insights.js`)

- **Visibility (0–100)**: the average over this week's runs of: named 1st = 1, 2nd = 0.85, 3rd = 0.7,
  later = 0.55, times 1 if recommended or 0.8 if only named; ×100.
- **Share of voice**: the business's mentions ÷ all tracked brands' mentions.
- **Recommended rate, average position, mention rate per question and per engine.**
- Every number is shown against last week, with the sample size where it matters.

### 6.5 Weekly checks (`services/scheduler.js`, `services/weeklyCheck.js`)

AI calls are slow and can cost money, so they never run inside a user's request (except the
booth, where the user explicitly asks and watches). Instead:

1. **Scheduler**: a timer in the API checks every 10 minutes for businesses with no scheduled check
   since the last Monday 07:00. If the server was off on Monday, the check starts when it is back.
2. **Queue**: `startCheck()` creates a `Check` row (status `queued`) and chains the job on a promise
   queue, then answers at once (HTTP 202). One check runs at a time, so a laptop running the local
   model is never overloaded.
3. **The check**: every prompt × every available engine × 3 times → `askEngine` → `analyzeAnswer` →
   save `Run` (source `weekly`) → update the progress counters. Gemini calls are paced for its free tier;
   after 3 failures in a row with nothing saved, the check stops.
4. **The email**: `briefingEmail.js` builds the briefing from the same `officeData()` the office uses
   and sends it to the team (`emailService.js`: SMTP if configured, otherwise a file in `server/.data/outbox/`).
5. **Restart safety**: on start-up, checks left `queued` or `running` are marked failed.

In the app, the booth's **Weekly check** card shows the last check, a live progress bar while one
runs (it asks the server every 3 seconds), and *Ask the engines now*.

---

## 7. Security

| Threat | Defence | Where |
|---|---|---|
| Stolen password database | scrypt hashes, never plain passwords | `lib/passwords.js` |
| Guessing which emails have accounts | same answer and same time for unknown email and wrong password | `authController.js` |
| Password guessing | rate limit per IP and per email | `routes/auth.js` |
| Stolen session from the database | only the SHA-256 of the cookie token is stored | `middleware/auth.js` |
| Session theft by JavaScript (XSS) | `httpOnly` cookie | `lib/cookies.js` |
| Another site sending requests as you (CSRF) | `SameSite=Lax` + Origin check + JSON only | `middleware/security.js` |
| Opening a competitor's office | `requireMember` on every business route; non-member = 404 | `middleware/autho.js` |
| Claiming someone else's business | DNS TXT record proof, one verified business per domain | `brandsController.js` |
| HTML injection in emails | every user-typed value goes through `escapeHtml` | `emailService.js` |
| Newsletter used to spam people | 5 sign-ups per hour per IP, welcome email only once | `routes/public.js` |

`node server/scripts/security-check.mjs` runs end-to-end access tests against the running API.

---

## 8. Questions you may be asked

**Why store every AI answer instead of just the score?**
AI answers are random: the same question gives different answers. Keeping every run lets us
recompute scores any way we like later, show the evidence behind a number, and show the sample size.

**Why is there no queue server like Redis?**
One process and one check at a time is enough for this scale. The queue is a promise chain and its
state is in the `Check` table, so it survives restarts. With many businesses, the same `startCheck`
interface could push to a real job queue (BullMQ, pg-boss) without changing the rest.

**Why Server-Sent Events and not WebSockets for the booth?**
The data only flows one way (server → browser) for one answer. SSE is plain HTTP, works through the
Vite proxy, and needs no extra library.

**Why PGlite?**
Anyone can clone and run the project with nothing installed, and it is still real PostgreSQL,
so the same Prisma code runs against a real server by setting one variable.

**How do you know a brand was "recommended"?**
`mentionService.js`: named inside a numbered or bulleted list item, or in bold. Named only in a sentence = mentioned, not recommended.

**Does the AI search the web?**
Gemini does: we turn on Google Search grounding (`tools: [{ google_search: {} }]`), so it answers
like a live assistant and tells us which pages it read. Those pages are saved with the run and
feed the Sources station. The local model and Claude answer from what they learned in training.

**Why does the website get its text from the API?**
One place to edit the copy (`server/src/content/siteContent.js`), no rebuild of the website, and
the same data pattern as the app. The links to the office come from the server's config.

**What would you do next?**
Connect ChatGPT and Perplexity (paid keys), add email preferences per user, and compare
sources cited by engines over time.
