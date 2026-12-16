# AGENTS.md — GEO Manager

Rules and context for every AI agent (Claude Code, Cursor, Copilot, Codex…) working in this repo.
Read this file fully before writing code. If a rule here conflicts with your defaults, **this file wins**.

> Working name: **GEO Manager**. Rename freely; nothing in the code should hard-code the name outside `client/src/data/data.js` (`app.name`).

---

## 1. Product context

### What we are building
A web app that acts as a business's **personal AI-visibility manager** for Generative Engine Optimization (GEO).
AI assistants (ChatGPT, Gemini, Perplexity, Claude, Google AI Overviews, Copilot) increasingly answer
"what's the best X for Y?" instead of search engines. Our app tells a business:

1. **Where it stands**: how often and how well AI engines mention or recommend it.
2. **How it compares**: against named competitors and the market average.
3. **Why**: sentiment, the sources the AI cites, content gaps, missing entity data.
4. **What to do next**: a prioritized action plan, like a manager assigning work.
5. **Whether it's working**: progress tracking that ties actions to visibility changes.

### The core positioning: a manager, not a dashboard
Competitors (Profound, Peec AI, Otterly, AthenaHQ, Semrush/Ahrefs AI features) mostly show numbers.
**We tell the user what to do, in priority order, and follow up.** Every screen must answer
"so what should I do?". Concretely:

- The home screen is a **briefing** ("This week: you lost 2 mentions on Perplexity to Competitor X. Do these 3 things."), not a wall of charts.
- Every metric links to the **action** that improves it.
- Actions have an owner, a status (`todo`, `in_progress`, `done`), an impact estimate, an effort estimate and a due date.
- After an action is marked done, the app **tracks its effect** on the metric it targeted.
- Tone of all copy: a calm, direct senior manager. Short sentences. No hype, no emoji in the UI.

### Domain glossary (use these exact names in code and UI)
| Term | Meaning |
|---|---|
| **Brand** | The user's business being tracked. |
| **Competitor** | Another business the brand is compared against. |
| **Engine** | An AI assistant we query (`chatgpt`, `gemini`, `perplexity`, `claude`, `ai_overviews`, `copilot`). |
| **Prompt** | A realistic question a customer would ask an engine ("best CRM for small agencies"). |
| **Run** | One execution of a prompt on one engine at one time. Answers vary, so each prompt is run several times. |
| **Mention** | The brand's name appears in an answer. |
| **Recommendation** | The brand is suggested as an answer, not just mentioned. Rank position matters. |
| **Visibility score** | 0–100. Share of runs where the brand is mentioned, weighted by position and sentiment. |
| **Share of voice** | Brand mentions ÷ all tracked-brand mentions for the same prompts. |
| **Sentiment** | `positive`, `neutral` or `negative` description of the brand in an answer. |
| **Source / Citation** | A URL an engine cites or relies on (Reddit, G2, Wikipedia, a blog). |
| **Action** | A task from the manager: what to do, why, expected impact, effort, status. |
| **Briefing** | The periodic manager summary (weekly by default). |

### Main modules (pages)
1. **Briefing** (home): headline summary, score change, top 3 actions, alerts.
2. **Visibility**: score over time, per engine, per prompt, mention vs recommendation rate.
3. **Competitors**: share of voice, head-to-head per prompt, who wins where.
4. **Prompts**: tracked prompts, add/remove, per-prompt results across engines.
5. **Sources**: which sites the engines cite; where the brand is missing.
6. **Action Plan**: the manager's prioritized task list (kanban or list).
7. **Progress**: actions completed vs. visibility trend, before/after per action.
8. **Settings**: brand profile, competitors, engines, briefing frequency.

---

## 2. Tech stack (fixed, do not swap without asking)

| Layer | Choice |
|---|---|
| Frontend | **React** (Vite), **JavaScript** (`.jsx` / `.js`, no TypeScript) |
| Styling | Plain CSS, **one `.css` file per component**, global design tokens in `client/src/styles/tokens.css` |
| Charts | Recharts (component-based, no hooks needed on our side) |
| 3D | **three.js**, used directly (no React wrapper: its hooks break §3.1). Scene code lives in `client/src/lib/office*.js` |
| Backend | **Node.js + Express** (REST, JSON); email through **nodemailer** (SMTP) |
| Database | **PostgreSQL** with **Prisma** ORM |
| Data | The Express API through **`client/src/services/api.js`** (no mock data since Nov 2026; every business has its own data) |

Do not add state libraries (Redux, Zustand, Jotai), data libraries (React Query, SWR), CSS frameworks or UI kits unless the user asks.

---

## 3. React rules (strict)

### 3.1 Hooks: only `useState` and `useEffect`
- The **only** hooks allowed anywhere in the client are `useState` and `useEffect`.
- **Forbidden**: `useContext`, `useReducer`, `useMemo`, `useCallback`, `useRef`, `useLayoutEffect`, `useId`, `useTransition`, custom hooks (`useSomething`), and **third-party hooks** (e.g. `useNavigate`, `useParams`, `useQuery`).
- Consequences we accept:
  - **Navigation** is the camera: `Office.jsx` keeps `focusedId` (which station the camera is at) in `useState` and passes it down as props. No react-router. The three.js scene is created in a `useEffect`; its host element arrives through a callback ref that is a `useState` setter (no `useRef`).
  - **Shared state** lives in the nearest common parent and is passed via **props**.
  - **Derived values** are computed inline during render (no memoization).
  - **Data loading** always follows the pattern in §3.4.

### 3.2 One component per file
- **Every component gets its own file**: `ComponentName.jsx` plus its own `ComponentName.css` next to it.
- Never define two components in one file, not even small helpers. A helper that renders JSX becomes its own component file.
- File name = component name = default export, in PascalCase.
- Function components only, declared as `function Name(props) {}` with `export default Name;` at the bottom.
- Keep a component under ~150 lines. If it grows, split it.

### 3.3 Data: always through `services/api.js`
- The office has **no mock data**: every screen shows the signed-in user's chosen business, loaded from Express.
- Components **never** hard-code business data (names, numbers, lists). UI labels are fine.
- Components don't call `fetch` themselves. They use `client/src/services/api.js`, whose function names and shapes match the REST endpoints (§4). The session is an httpOnly cookie the browser sends by itself; client code never reads or stores tokens.
- A new business has no runs yet: numbers are `null` and lists are empty. Every page and 3D board must handle that (show "–" or a clear next step), never crash or fake numbers.
- SMU (smu.tn) is no longer built in as mock data. It is the example in placeholders, and the **sample office** (Dec 2026, for demos): `POST /api/brands/sample` (`services/sampleOffice.js`) creates South Mediterranean University with `Brand.sample = true`, competitors, prompts, tasks (3 done, 2 in progress, 3 to do) and 288 seeded runs over 8 weeks from six engines (`model: 'sample data'`), read by the real mention detector so every number is computed like real runs. "Sign in as SMU (demo)" opens it; the new-business form links to it. It must always be labelled: "Sample data" badge in the account menu, a briefing alert, a "Sample" tag on each booth history row. Never present it as real visibility.
- The public website (`site/`) gets its words from the API too (Dec 2026): `server/src/content/siteContent.js` (plain data), served by `GET /api/site`, `/api/site/home`, `/api/site/about` (`controllers/siteController.js`, which sets `appUrl`/`signUpUrl` from `config.js`). The site's `vite.config.js` proxies `/api` to port 4000.
- **Everything runs locally (user's choice, Dec 2026): no deployment files, no hosting setup.** Don't add Docker, Render or production serving unless asked.

### 3.4 Data-loading pattern (use this exact shape)
```jsx
import { useState, useEffect } from 'react';
import { getVisibility } from '../../services/api';
import './VisibilityPage.css';

function VisibilityPage(props) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getVisibility(props.brandId)
      .then((res) => { if (active) setData(res); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [props.brandId]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  // render data
}

export default VisibilityPage;
```
Every page handles **loading, error and empty** states with the shared `LoadingState`, `ErrorState`, `EmptyState` components.

### 3.5 Other conventions
- Props: destructuring in the signature is fine (`function KpiCard({ label, value, delta })`).
- Lists always have a stable `key` taken from data `id`, never the array index.
- No inline style objects except for dynamic values (e.g. a bar width).
- CSS class names: `component-name__element--modifier` (BEM-ish), prefixed by the component name to avoid collisions.
- Accessibility: semantic HTML (`button` for actions, `nav`, `main`, headings in order), visible focus states, `alt` on images, labels on inputs.

---

## 4. Backend rules (Express)

- REST under `/api`, JSON only. Resources follow the glossary:
  `GET /api/brands/:id/briefing`, `/visibility`, `/competitors`, `/prompts`, `/sources`, `/actions`, `/progress` (all built; sources are read from answer text: links, bare domains, named platforms, `services/sources.js`; progress compares the score 14 days before and after each finished task, `services/progress.js`);
  `POST/PATCH/DELETE` on `/prompts`, `/competitors`, `/actions/:actionId`.
- Layering: `routes/` (URLs only) → `controllers/` (request/response) → `services/` (business logic, engine querying, scoring) → Prisma (`src/db.js`).
- **Accounts and access (Nov 2026).** Users sign up and sign in (`/api/auth/signup`, `/login`, `/logout`; `GET /api/session` returns `{ user: null }` when signed out). A user can belong to many businesses and a business to many users through `Membership` (role `owner` | `member`); people invited by email without an account get an `Invite` and join on sign-up. Rules that must never be weakened:
  - Passwords: scrypt (`lib/passwords.js`), 10 to 128 characters; unknown email and wrong password give the same answer and take the same time.
  - Sessions: random 256-bit token in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production); only its SHA-256 is stored (`Session`). Sign-out deletes the row.
  - Remember me (`remember` in the login/sign-up body, boolean; sign-up defaults to true, login to false; the UI box starts ticked): on = cookie with `Max-Age` 30 days and a session renewed at most once a day while used; off = browser-session cookie (no `Max-Age`) and a 12-hour server limit. Stored as `Session.remember`.
  - Middleware split: `middleware/auth.js` = **authentication** (`loadSession`, `requireUser`); `middleware/autho.js` = **authorization** (`requireMember`, `allowUnverified`). Never merge them back.
  - **Guest demo (Dec 2026, while the product is a demo):** "Sign in as SMU (demo)" on the login and sign-up pages calls `POST /api/auth/guest`: a user named Guest with a random `@guest.invalid` address (reserved: sign-up rejects it) and a random password nobody knows, for that browser session only (no `Max-Age`, 12-hour server limit), so the app opens on the login page again next time. Guests left without a live session for over an hour are deleted when the next guest starts. `POST /api/auth/claim` turns the guest into a real account (name, email, password) and keeps its offices. Logging out a guest deletes it and every office only it could open. Guests land in the SMU sample office (below). Guests pass the same `requireMember` checks as everyone; the session payload has `user.guest` and `user.email: null`.
  - **Every route under `/api/brands/:brandId` passes `requireMember`** (or `requireMember({ owner: true })` for team changes and verification). Not a member = **404**, so other businesses can't even be confirmed to exist. Every query is scoped by `brandId` from `req.brand`, never from the body.
  - Writes must come from an allowed origin (`ALLOWED_ORIGINS`) with a JSON body (`middleware/security.js`); security headers on every response; sign-in and sign-up are rate-limited.
  - Ownership proof: a DNS TXT record `geo-manager-verify=<token>` on the domain (or `_geo-manager.<domain>`); one verified business per domain. "Skip for now" is allowed unless `REQUIRE_VERIFICATION=true`.
  - Run `node server/scripts/security-check.mjs` against a running API after touching auth or brand routes; all checks must pass.
- Validate every request body. Return errors as `{ "error": { "code": "...", "message": "..." } }` with the right HTTP status.
- Secrets (engine API keys, DB URL) only in `.env`, never committed. Keep `.env.example` up to date.
- Engine querying is **asynchronous** (a queue or scheduled job), never inside a user request.
  **Weekly checks (Dec 2026):** `services/scheduler.js` (a timer in the API, every 10 min) queues a check for every non-sample business with prompts and no scheduled check since the last Monday 07:00 (`WEEKLY_CHECK_DAY`, `WEEKLY_CHECK_HOUR`, `WEEKLY_CHECKS=off`). `services/weeklyCheck.js` runs one check at a time on a promise queue: every prompt (max 20) × every available engine × `WEEKLY_RUNS_PER_PROMPT` (default 3), each saved as a `Run` with `source: 'weekly'`, progress in the `Check` row (`queued` → `running` → `done` | `failed`; interrupted checks are marked failed at start-up). Gemini is paced for its free tier; 3 failures in a row with nothing saved stop the check. `POST /api/brands/:id/checks` (member, 6/hour) starts one by hand and answers 202; `GET` lists the last 5. In the app: `WeeklyCheck` in the phone booth panel (polls every 3 s while active). When a check finishes, `services/briefingEmail.js` emails the briefing (same `officeData()` as the office, inline-styled tables, every user value escaped) to every member with a real address.
  **Email** (`services/emailService.js`): `SMTP_HOST` set = nodemailer; not set = the email is saved as an .html file in `server/.data/outbox/` (nothing leaves the computer).
  **One exception: the live phone booth.** `POST /api/brands/:id/runs` asks an engine *because the user pressed Call*, and streams the answer back as Server-Sent Events (`start` -> `delta`* -> `done` | `error`). It is rate-limited (8 calls/min per IP, `middleware/rateLimit.js`), fails fast with a JSON 503 when no API key is set, and saves every call as a `Run`. The system prompt never names the brand: we measure what the engine says on its own. **One labelled exception (Dec 2026, user's choice):** in the SMU sample office only, `DEMO_HINT` (`services/sampleOffice.js`) adds a fact sheet about SMU to the system prompt, and the run's model is saved as `<model> · demo hint` (shown in the live answer, tagged "Demo hint" in the history). Answers are kept short (numbered list of 3 to 5 options, under 120 words).
- Engines (`services/engineService.js`, listed by `GET /api/engines` with availability):
  - `local` (free, default without a key): a model on this computer through Ollama's HTTP API (`OLLAMA_MODEL`, default `qwen3.5:4b`), warmed up at server start and kept loaded 30 min. Small local models invent facts, so the UI says its results are not what students actually see. Use it for development and demos, never as a real visibility claim.
  - `gemini` (free tier, optional): Google Gemini through its REST API with plain `fetch` and SSE (`GEMINI_MODEL`, default `gemini-2.5-flash`, thinking off). Off until `GEMINI_API_KEY` is set. **Web search (Dec 2026):** the request carries the `google_search` tool (Google Search grounding) unless `GEMINI_SEARCH=off`; the pages it used (`groundingMetadata.groundingChunks[].web`: `{ title, uri }`, title = domain, uri = a Google redirect) are saved in `Run.citations`, shown under the booth's verdict (`RunCitations`) and counted by `services/sources.js` next to the sources read from the answer text; the run's model reads `<model> · web search`. Local and Claude answer from memory (`citations: []`). ChatGPT and Perplexity are not connected (paid keys; user's choice: free options only); AI Overviews and Copilot have no public API.
  - `claude` (paid, optional): Claude through the official `@anthropic-ai/sdk` (model from `ENGINE_MODEL`, default `claude-opus-5-5`, low effort, server-side refusal fallback on). Off until `ANTHROPIC_API_KEY` is set.
  - The booth's engine picker shows only what is available; `DEFAULT_ENGINE` overrides the choice. Mention detection (`services/mentionService.js`) matches tracked brand aliases whole-word (short all-caps acronyms case-sensitively), records order of first mention, and marks a brand *recommended* when it is named in a list item or in bold. The client mirror for live highlighting is `client/src/lib/mentions.js`.
- Storage: Prisma 6 + PostgreSQL (`prisma/schema.prisma`: User, Session, Brand, Membership, Invite, Competitor, Prompt, Action, Run (with `source`: booth | weekly | sample), Check, NewsletterSubscriber). A local database made before a schema change is upgraded by the idempotent `UPGRADES` SQL in `db.js`: add to it whenever the schema changes. With `DATABASE_URL` set it uses that server (`npm run db:push` once). Without it, an **embedded PostgreSQL (PGlite)** in `server/.data/` is created from `prisma/init.sql` on first start, so a fresh checkout needs nothing installed. After changing the schema run `npm run db:sql` to regenerate `init.sql`. Pin Prisma 6 (and `pglite-prisma-adapter` 0.6.x) until 8.x leaves release candidate.
- Scores are **probabilistic**: store every run, compute aggregates from runs, and show sample size when it matters.

---

## 5. Folder structure

```
geo-manager/
├── AGENTS.md
├── CLAUDE.md                     # points to this file
├── README.md                     # how to install and run locally (also client/, server/, site/ README.md)
├── docs/ARCHITECTURE.md          # how the parts fit together, with diagrams and interview Q&A
├── client/                       # React + Vite
│   └── src/
│       ├── main.jsx
│       ├── App.jsx               # session flow: login / sign up -> add business -> verify (or skip) -> that business's office
│       ├── components/AuthPage/  # signed-out shell: LoginPage or SignUpPage (AuthForm, PasswordField, RememberMe), ?mode=login|signup
│       ├── lib/cast.js  authCast.js # the website's cast (copy of site/src/lib/cast.js) sitting on the account card
│       ├── lib/officeLayout.js   # stations: label, title, hotspot point, camera view
│       ├── lib/officeBuild.js    # the room and furniture, built from shapes
│       ├── lib/officeFurniture.js # mid-century pieces: cantilever chairs, lounge chair, leather sofa, mushroom/arc lamps, flip clock, wire rack, acrylic shelf, chrome cube, ceiling fan, wavy rug, gallery wall
│       ├── lib/officeBoards.js   # live data drawn onto boards (memo, whiteboard, TV, calendar, posters)
│       ├── lib/officeScene.js    # renderer, lights, camera flights, drag-to-look, hotspot tracking
│       ├── lib/officePalettes.js # room colours + lights per palette (UI half in tokens.css)
│       ├── lib/mission.js        # current objective + task-complete payoff text
│       ├── services/api.js       # every call to the Express API (session cookie sent by the browser)
│       ├── styles/tokens.css     # colours, type, spacing, radius, shadows
│       ├── styles/global.css
│       ├── components/           # reusable UI, one folder per component
│       │   └── KpiCard/KpiCard.jsx + KpiCard.css
│       └── pages/                # one folder per page/module
│           └── BriefingPage/BriefingPage.jsx + BriefingPage.css
├── site/                         # Public marketing website (React + Vite, port 5174), see §6.3
│   ├── public/stickers/          # cut-outs from the client's licensed reference boards (see §6.3)
│   ├── public/diary/             # the diary's cut-outs: gems/ (pearls, rhinestones, sequins), letters/ (craft letters), tag-blue
│   ├── scripts/dev-all.mjs       # `npm run dev` also starts the office (5173) and API (4000) so "Try the office" works
│   └── src/
│       ├── services/api.js       # getSite / getHome / getAbout / subscribeNewsletter (all through the API)
│       ├── lib/cast.js           # the 3D toy cast, built from shapes
│       ├── lib/castStage.js      # matter.js physics (cast toys, reused later on the desk)
│       ├── lib/deskBuild.js      # the manager's desk: walnut top, lamp, phone, mug, note, Gazette, Maestro
│       ├── lib/deskBook.js       # the process book: cover + bendable leaves turning around the spine
│       ├── lib/deskPages.js      # canvas textures: diary cover, sticky note, wood, newspaper
│       ├── lib/diaryPages.js     # the book's left pages as a diary collage; right pages in diaryEvidence.js
│       ├── lib/diaryCollage.js   # collage pieces: torn scraps, washi, Polaroid, label strip, stamp, imperfect pen and crayon marks
│       ├── lib/diaryArt.js       # loads public/diary/ and sticks it on: gems, pearl strands, sequin spills, craft words,
│       ├── lib/deskDoodles.js    # hand-drawn marks: wobbly pen, crayon, tape, doodles (seeded)
│       ├── lib/footerCast.js     # the five agents standing in the footer (3D, bob, watch the pointer, hop)
│       ├── lib/deskExtras.js     # flip clock (MON 08:00) and framed prints on the desk wall
│       ├── lib/deskScene.js      # renderer, lamp-on intro, scroll-driven camera path and page turns
│       ├── lib/letterRain.js     # physical letter tiles when a puzzle is solved
│       ├── components/  pages/   # HomePage, AboutPage (The GEO Gazette)
└── server/                       # Express
    ├── src/
    │   ├── index.js                        # middleware order: headers -> JSON -> origin check -> session
    │   ├── db.js                           # Prisma on DATABASE_URL, or embedded PostgreSQL in .data/
    │   ├── routes/auth.js  brands.js  public.js # URLs only; brands.js puts requireMember on every :brandId route; public.js = website
    │   ├── controllers/authController.js   # sign up / in / out, session
    │   ├── controllers/brandsController.js # create business, verify domain, team and invites
    │   ├── controllers/officeController.js # briefing, visibility, competitors, prompts, actions
    │   ├── controllers/runsController.js   # phone booth: validation + SSE stream
    │   ├── controllers/checksController.js # weekly checks: list, start now
    │   ├── controllers/siteController.js  newsletterController.js # the website's copy and sign-ups
    │   ├── content/siteContent.js          # every word on the public website
    │   ├── config.js                       # app URL and allowed origins
    │   ├── services/insights.js            # computes every office number from stored runs
    │   ├── services/sources.js  progress.js # pegboard (sites in answers) and calendar (before/after each task)
    │   ├── services/sampleOffice.js        # the SMU sample office for demos (seeded, labelled)
    │   ├── services/starterPlan.js         # first tasks for a new business
    │   ├── services/engineService.js       # local (Ollama), Gemini and Claude engines
    │   ├── services/weeklyCheck.js  scheduler.js # the Monday check: queue and timer
    │   ├── services/emailService.js  briefingEmail.js # SMTP or outbox, the briefing email
    │   ├── services/mentionService.js      # who was named, in what order
    │   ├── services/brandService.js        # a business and its competitors' aliases
    │   ├── services/runStore.js            # saves runs
    │   ├── lib/passwords.js  tokens.js  cookies.js  validate.js
    │   └── middleware/auth.js (who)  autho.js (may they)  security.js  errors.js  rateLimit.js
    ├── prisma/schema.prisma  init.sql
    ├── scripts/security-check.mjs          # end-to-end access tests (run against a live API)
    └── .env.example
```

---

## 6. UI and design taste

### 6.1 The skill
A design skill (kept outside the repo since Nov 2026, in `../geo-manager-claude/skills/design-taste-frontend/`; copy it back to `.claude/skills/` to use it) is available (from
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill), MIT). It is built for **marketing
websites**. Use it for the public **landing page** and marketing pages. For the **app dashboard**,
follow §6.2, which takes the same principles and applies them to a product UI.

### 6.2 Dashboard design rules
- **One system.** All colours, font sizes, spacing, radii and shadows come from `tokens.css`. No ad-hoc hex values in component CSS.
- **An explorable office.** The app is a 3D office built in code (`lib/officeBuild.js`: boxes, cylinders, canvas textures, no model files). Each object is a **station** = one module: table → Briefing, whiteboard → Action plan, TV → Visibility, pegboard → Sources, calendar → Progress, phone booth → Prompts, lounge → Competitors. Stations are defined once in `lib/officeLayout.js`. Clicking a hotspot or a pill in the bottom `StationBar` flies the camera to the object; a title card flashes; the module's panel slides in on the right while the object stays in view (the camera view is offset). "Back to the room" or Escape returns.
- **Mid-century furnishing (client's licensed boards, Nov 2026).** The office is furnished after the client's mood boards: chrome cantilever chairs round the table, lacquered dome pendants, a black tufted leather sofa with plaid cushions on a wavy checker rug, a walnut lounge chair and ottoman, an arc lamp, mushroom lamps, a flip clock at MON 08:00, a wire magazine rack by the pegboard, a smoked acrylic shelf, a chrome cube table, a slowly turning matte-black ceiling fan (`spinners`, still under reduced motion) and a gallery wall with the licensed Bauhaus poster (`public/decor/`). Design classics keep their own materials in every palette; only `mushroom` (lamp lacquer) and `rug` come from the palette. Meshes may carry per-face material arrays, so dispose code must handle arrays.
- **Live data on the objects.** The memo, whiteboard notes, TV chart, calendar due dates, lounge posters and the pegboard cards (top cited sites) are drawn from real data (`lib/officeBoards.js`) and redrawn when tasks change. Draw only after `document.fonts.ready`.
- **The phone booth is live.** Its panel (`PromptsPage`) calls a real engine through Express: `BoothDialer` -> `LiveAnswer` (streams in, brand in amber, competitors underlined) -> `RunVerdict`, plus `RunHistory`. The screen inside the 3D booth mirrors the call (`drawBoothScreen`, redrawn at most every 150 ms) and stamps the verdict; a `MissionBanner` announces "Mentioned #2", "First pick" or "Not mentioned".
- **Mission layer.** The manager's voice, staged like a mission: the splash says "This week's mission" with the briefing headline; an always-on `MissionObjective` says what to do next (read the memo, then start or finish the next task); the objective's hotspot is a waypoint with a live distance; letterbox bars slide in during camera flights; `MissionTitleCard` flashes on arrival; `MissionBanner` shows "Task complete" with the expected impact. The rule for the objective lives in `lib/mission.js`.
- **Inspired by, never copied.** The explorable-office idea and the mission framing are genres, not products. Never use another studio's or game's logos, fonts (e.g. no Pricedown-style lettering), screens ("Mission Passed"), characters, room layout or colour scheme.
- **Palettes (themes).** The office ships four palettes, switched from the top bar and remembered in `localStorage` (key `palette-v2`; bump the version to reset everyone's saved choice when the default changes): **Night shift** (default since Nov 2026: navy room at night, warm lamps, cyan screens; panels are dark in both modes), **Sidi Bou Said** (white-washed walls, cobalt doors and frames, terracotta floor), **Nordic studio** (white brick, ash wood, black steel, forest green) and **Warm loft** (the original). Each palette has two halves that must stay in step: room materials, sky, pegboard and lights in `lib/officePalettes.js` (three.js cannot read CSS variables), and UI colours in `tokens.css` under `[data-palette="<id>"]` (plus `[data-palette="<id>"][data-theme="dark"]`). Changing palette rebuilds the scene and puts the camera back where the user was. Text on the accent uses `--on-accent-bright`; accent text on the dark HUD uses `--hud-accent` (a lighter shade when the accent is dark). Type: Inter for UI, Anton for title cards and station titles, Caveat only for handwriting drawn on boards.
- **Calm inside the panels.** Panel content stays calm and readable: memo on paper, the one next action as a card with a pulsing primary button, tables, lists, short insight titles. One primary action per panel.
- **Panels respond to their width, not the viewport.** `.station-panel__body` is a size container; page and component CSS uses `@container (max-width: …)`. Only the shell (office, HUD, top bar, station bar, panel frame) uses `@media`. The office and the panel frame use `overflow: clip` (not `hidden`): with `hidden`, focusing a button scrolls the whole room up.
- **No violet or lavender** in the brand palette or module tiles.
- **Account pages wear the website's look (client's request, Dec 2026).** Login and sign-up (`AuthPage` sets `data-skin="home"`, which re-points the tokens in `tokens.css`) use the public site's night desk, paper card, charcoal ink and lavender pill button, not an office palette; lavender is allowed there as on `site/`. `AuthCast` seats Maestro, Pip, Zuzu, Orbit and Bea on the card's top edge (`lib/authCast.js`, toys from `lib/cast.js`, a copy of `site/src/lib/cast.js`: keep them in step): eyes follow the pointer and the caret while typing, a toy hops when the pointer passes over it, all hop once on arrival (not under reduced motion); no WebGL = no cast.
- **No AI-slop tells:** no gradient blobs, emoji icons, sparkle icons, or "Unlock the power of…" copy.
- **Type scale:** 12/14/16/20/24/32, plus 64px (`--text-display`) for title cards only. Use tabular numerals for metrics.
- **Spacing:** 4px grid. Generous whitespace. Equal left and right edges.
- **Hierarchy:** one primary action per screen. The manager's "next action" is always the most prominent element on the Briefing.
- **Data viz:** every chart has a title that states the insight ("Perplexity mentions fell 18% this week"), not just "Mentions". Limit to 1–2 accent series and grey for the rest. Label units.
- **Micro-interactions:** subtle hover (cards lift 1–2px, buttons darken), 150–200ms transitions, respect `prefers-reduced-motion`. No scroll-jacking or fade-in on every element.
- **Real-looking content:** realistic mock brands, prompts and numbers in `data.js`. No "Lorem ipsum" or "Company A".
- **Responsive:** under 768px there is no 3D scene: `MobileOffice` shows the same stations as a grid of room cards with the same mission layer, and panels open full-screen. Usable down to 390px. Respect `prefers-reduced-motion`: camera moves become instant, title cards are skipped.
- **Dark mode** through tokens (`[data-theme="dark"]`), designed together with light mode, not added afterwards.

### 6.3 Public website (`site/`)
The marketing site follows the same React rules (§3: only `useState`/`useEffect`, one component per file, content in `server/src/content/siteContent.js` through the API and `services/api.js`, loading/error/empty states) and the same product story (§1). Its look is its own:
- **Style reference:** ribbit.dk (palette, giant condensed serif, glossy toy characters) and banorama.banenor.no (illustrated cast, extruded lettering, playful learning). Inspired by, never copied: no reference logos, characters, copy or layouts.
- **Palette exception (client's request, Nov 2026):** the site uses lavender `#A88BFA` with off-white `#FAFAFA`, charcoal `#2F2F2F` and chocolate `#502B1A`. This overrides the "no violet or lavender" rule **for `site/` only**; the app keeps its own palettes. Never cream/beige grounds or orange accents.
- **Type (client's request, Nov 2026):** Apple's SF Pro through the system stack (`'SF Pro Display', -apple-system, BlinkMacSystemFont`) on Apple devices, **Inter** (Google Fonts) everywhere else; SF Pro itself is never self-hosted (Apple's licence forbids it). One family for body, headlines (`--display-weight` 600, `--display-tracking` -0.035em) and the wordmark; the canvas pages in `deskPages.js` use the same stack. Caveat for handwriting on the other desk objects, Nanum Pen Script, Special Elite and Anton only in the diary and the module folders (`--font-diary`, `--font-typed`, `--font-label`); Limelight + Old Standard TT only in the Gazette. **Amny** (`public/fonts/amnyfont.ttf`, `--font-amny`) is the client's own handwriting font (Dec 2026): only for a few short handwritten notes (today the folders' "pick a file" hint and sticky note, and the newsletter pigeon's card), never body text; it has no accents, curly quotes, arrows or hearts, so those stay in the diary pen.
- **Home = The Manager's Desk:** a night office desk in three.js (`lib/desk*.js`, no model files). A lamp flickers on (replaces any preloader), the hero card fades in beside the desk, then one sticky canvas inside a tall scroll track (`DeskStory`) carries the camera to the leather process book, opens it and turns its five pages (ask, read, brief, act, track; content in `siteContent.js` `desk`), then slides down the desk (`STORY.slideStart`): the book leaves the frame and `ModuleFolders`, pulled up over the last screen of the track with a clear top, rises on the same walnut, so there is no seam between the two sections. Scroll progress comes from GSAP ScrollTrigger (`scrub`), the only use of GSAP; the timeline fractions live in `STORY` in `deskScene.js`. Overlays fade with the CSS variable `--p`. The book is a girl's diary kept as a collage (client's request, Dec 2026): ruled white paper; handwriting in **Nanum Pen Script** (traced so it reads as ink; accents added by hand since the font has none); the step word in photo cut-out craft letters on a torn paper scrap (a missing letter is written in gel pen); the aside on a torn sticky note; a label-maker strip (Anton) and a worn rubber stamp; a Polaroid whose photo (an office render or a furniture cut-out on a colour) gets doodles drawn over it; typed slips in Special Elite on torn receipts; on each evidence page a cut-out object turned into a character with drawn eyes, arms and a speech bubble; imperfect pen and crayon marks; pearls, rhinestones and sequins. No cast figures in the book. Layout is in `lib/diaryPages.js` (left pages) and `lib/diaryEvidence.js` (right pages), the pieces in `lib/diaryCollage.js`, the copy in `siteContent.js` (`collage` per page, `character` per evidence). The cover is unchanged (burgundy leather, serif title). Cut-outs and photos are loaded by `loadDiaryArt()` (called from `loadDeskFonts`) before any page is drawn. Phones dive onto the right-hand (evidence) page with a glass caption. Loading states are full-screen (dark on home) and `main.jsx` forces the top on load, so the footer never shows first. Desk colours: `--desk-*` tokens; 3D colours in `deskBuild.js`. Planned next: phone station with live AI chat, calendar with draggable notes, newspaper to the Gazette, a door to the app.
- **The cast:** Maestro (manager), Pip, Zuzu, Orbit (engines) and Bea (the brand), built in `lib/cast.js` as glossy vinyl toys. In the hero they fall with real physics (matter.js), land on the headline's words (`data-obstacle`; `"wide"` = desktop only), can be grabbed, thrown and clicked to jump; double-click flips gravity. Eyes follow the pointer. The same five stand in the footer (`FooterCast`, silhouettes only as a no-WebGL fallback).
- **About = The GEO Gazette:** a 1920s newspaper (masthead, columns, drop cap, engraved staff portraits of the cast, classifieds) with a playable word search and 6x6 sudoku; solving one drops physical letter tiles.
- **Motion:** lamp intro once, one pinned scroll story (`DeskStory`), hover lifts and button presses; anything looping past 5 s has a pause button; `prefers-reduced-motion` places the cast without falling and skips the rain.
- **Reference boards (client holds the rights, Nov 2026):** the client licensed items from their mood boards (mid-century furniture and object collages, Kinder-Kultur-style cut-paper posters, dröm-style outlined objects, the #30ua folders, the "Paul on…" cards, the "Requirement" poster, the rugs poster). Their furniture/object photos are used as cut-outs in `public/stickers/` (cut with a flood-fill script; transparent PNG). Layouts and techniques from the boards may be reused freely. Our own cast stays our own: never copy the boards' characters.
- **Home sections after the book:** `ModuleFolders` (seven case files floating over the night desk, Dec 2026: label-maker tab, the room's question in pen on the front; each bobs on its own rhythm with a pause button, still under reduced motion; hover or focus slides the file out, a Polaroid of the room and one typed fact from the SMU sample office tagged "Sample"; the Briefing file starts open; touch screens show every file open; layout in em scaled to the container; each links to `appUrl/?station=<id>`, which the office reads in `requestedStation()` to open that room), `ChatDemo`, `ManagerCards` ("Maestro on…" typed index cards, one word circled in red pen; drag the top card away or press Next), `OfficeTeaser`, `ClosingCall`. Typewriter text uses `--font-type` (the system monospace stack), only on those cards and poster labels.
- **Gazette insert:** `GazetteWanted`, a poster pasted at the end of the paper: numbered requirements in Old Standard TT, chocolate/lavender/pink/butter blocks, a cut-out chair, and a red pen line that draws itself (stroke-dashoffset) down to a green "Your spot" tag when scrolled into view.
- **Newsletter pigeon:** `NewsletterPigeon` (mounted in `App.jsx`, copy in `site.newsletter`) flies up on every visit (user's choice, Dec 2026; nothing is stored), when the "Get your first briefing" section (`ClosingCall`, `#contact`) reaches the middle of the screen (never on pages without it): the client's drawing of a pigeon in a green hat (`public/stickers/pigeon.webp`) holds a card with the hand-lettered heading (Amny, capitals), the email field and Send (`NewsletterForm`), and a "Close it" button with a hand-drawn circled cross sits top right. Escape or the backdrop also close it; once closed it stays away until the page is opened again. On phones the bird is wider than the screen so the card is big enough to type on. Send calls `POST /api/newsletter` (rate-limited 5/hour per IP): the address is saved in `NewsletterSubscriber` and one welcome email goes out (same 201 answer for new and known addresses).
- **Contacts** use `.example` addresses until the real domain exists.

---

## 7. Workflow for agents

1. Read this file and the relevant existing components before writing code.
2. For a new feature: **data shape on the server (Prisma model or `siteContent.js`) → endpoint → function in `api.js` → components (one file each) → page**.
   Every new file starts with a comment saying what it does and where it fits (the project is presented in interviews; `docs/ARCHITECTURE.md` explains the whole, keep it in step).
3. Reuse existing components before creating new ones. Check `components/` first.
4. After building UI, run the app and check it visually at 1440px and 390px.
5. Don't install new dependencies without saying why.
6. Keep commits small and descriptive. Never commit `.env`.
7. If a request conflicts with these rules (e.g. it needs `useContext`), **say so and propose a compliant alternative** before deviating.

## 8. Definition of done (per component)
- [ ] Own `.jsx` + `.css` file, PascalCase, default export
- [ ] Only `useState` / `useEffect`
- [ ] Data from the API via `api.js`, nothing hard-coded
- [ ] Loading, error and empty states handled (pages)
- [ ] Uses tokens only; looks right in light and dark at 1440px and 390px
- [ ] Copy follows the "calm senior manager" tone
