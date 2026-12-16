# GEO Manager

An AI-visibility manager for universities and brands. It asks AI engines the questions your
customers ask, reads every answer, and tells you, like a manager, what to fix first.

| Folder | What it is | Address |
|---|---|---|
| `site/` | Public website (the Manager's Desk, the folders, the GEO Gazette) | http://localhost:5174 |
| `client/` | The app: a 3D office per business, with the live phone booth | http://localhost:5173 |
| `server/` | The API (Express): accounts, businesses, AI engines, weekly checks, email, the website's copy | http://localhost:4000 |
| Database | PostgreSQL with Prisma (embedded by default, nothing to install) | `server/.data/` |

Rules for anyone (or any AI agent) changing the code are in [AGENTS.md](AGENTS.md).
How the parts fit together, with diagrams and the reasons behind each choice: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Where everything is

| Part | Where | Start reading at |
|---|---|---|
| **Frontend: the app** (React + three.js) | `client/src/` | `main.jsx` → `App.jsx` → `components/Office/Office.jsx` |
| **Frontend: the website** (React + three.js) | `site/src/` | `main.jsx` → `App.jsx` → `pages/HomePage/HomePage.jsx` |
| UI components (one folder each: `.jsx` + `.css`) | `client/src/components/`, `site/src/components/` | |
| How the frontends talk to the backend | `client/src/services/api.js`, `site/src/services/api.js` | |
| **Backend** (Node.js + Express) | `server/src/` | `index.js` (the request flow is drawn at the top) |
| URLs → request handling → business logic | `routes/` → `controllers/` → `services/` | `routes/brands.js` |
| **Database** (PostgreSQL + Prisma) | `server/prisma/schema.prisma`, `server/src/db.js` | `schema.prisma` (every table, commented) |
| **AI engines** (local Ollama, Gemini, Claude) | `server/src/services/engineService.js` | |
| Reading an AI answer (was the brand named? which rank?) | `server/src/services/mentionService.js` | |
| Scores from stored answers | `server/src/services/insights.js` | |
| **Weekly checks** (scheduler + queue) | `server/src/services/scheduler.js`, `weeklyCheck.js` | |
| **Email** (Monday briefing, newsletter) | `server/src/services/emailService.js`, `briefingEmail.js` | |
| Website copy (every word on the site) | `server/src/content/siteContent.js` | |
| Security (sign-in, sessions, access) | `server/src/middleware/`, `server/src/lib/` | `middleware/autho.js` |

---

## 1. Install once

1. **Node.js 22 LTS or newer**: https://nodejs.org (it includes `npm`). Check: `node -v`
2. **Git**: https://git-scm.com. Check: `git --version`
3. **VS Code**: https://code.visualstudio.com
4. Optional, for the live phone booth: **Ollama** (free, local AI): https://ollama.com, then:
   ```
   ollama pull qwen3.5:4b
   ```

## 2. Get the code

```
git clone https://github.com/amanydhouib/geo-manager.git
cd geo-manager
code .
```

## 3. Install the packages

In VS Code: **Terminal → New Terminal**, then run each line:

```
npm --prefix client install
npm --prefix server install
npm --prefix site install
```

Run these again after pulling changes that add a package.

## 4. Run everything

```
npm --prefix site run dev
```

One command starts the website, the office and the API. Open:

- Website: http://localhost:5174
- Office (the app): http://localhost:5173
- API health check: http://localhost:4000/api/health

Stop with **Ctrl+C**. On Windows you can also double-click `start-geo-manager.bat`.

### First visit

1. The office shows the **login page**; press *Create an account* for the **sign-up page** (or open http://localhost:5173/?mode=signup). Keep **Remember me** ticked to skip the login next time.
   Just showing it around? Press **Sign in as SMU (demo)** under the card: you land, as a guest with no email or password, in the **SMU sample office** (South Mediterranean University, Tunis): eight weeks of sample answers from six engines, five competitors, eight prompts and a task history, so every station has something to show. It is labelled *Sample data* everywhere; calls you make in the phone booth are real. The guest lasts for that browser session, so the next time you open the browser you start at the login page again.
   Keep it later from the account menu (*Keep this office: add an email*); logging out of a guest deletes it.
2. **Add your business**: name, website, competitors, the questions customers ask AI (or press *Open the SMU sample office*, or *fill in the example*).
3. **Prove you own the domain** with a DNS TXT record and press Check, or press **Skip for now** for local testing.
4. Your business's own office opens. Add more businesses or teammates from the account menu (top right).

### Run one part at a time (optional)

```
npm --prefix server run dev      # API only, restarts when you save a file   -> :4000
npm --prefix client run dev      # office only                               -> :5173
npm --prefix site run dev:site   # website only                              -> :5174
```

## 5. See the database

The database is PostgreSQL. With no settings it runs embedded inside the API and is saved in
`server/.data/pglite` (created on first start, never committed).

```
npm --prefix server run db:show                     # every table and how many rows it has
npm --prefix server run db:show -- User             # the latest 20 rows of a table
npm --prefix server run db:show -- Brand
npm --prefix server run db:show -- Membership       # who belongs to which business, and their role
npm --prefix server run db:show -- sql "SELECT name, domain, \"verifiedAt\" FROM \"Brand\""
```

Guests show up as users named `Guest` with an `@guest.invalid` address.
Tables: `User`, `Session`, `Brand` (a business), `Membership` (user ↔ business, owner or member),
`Invite`, `Competitor`, `Prompt`, `Action` (tasks), `Run` (every engine answer, with its `source`:
booth, weekly or sample), `Check` (one weekly check and its progress), `NewsletterSubscriber`.
Password hashes, session ids and verification codes always print as `(hidden)`.
These commands are safe while the app runs: they read a copy of the data.

The structure of every table is in `server/prisma/schema.prisma`.

### Use a real PostgreSQL server instead (optional)

```
docker run --name geo-db -e POSTGRES_PASSWORD=geo -e POSTGRES_DB=geo -p 5432:5432 -d postgres:17
```

Then create `server/.env` (copy `server/.env.example`) with
`DATABASE_URL=postgresql://postgres:geo@localhost:5432/geo` and run:

```
npm --prefix server run db:push      # create the tables
npm --prefix server run db:studio    # browse and edit the data in your browser (Prisma Studio)
```

Free hosted PostgreSQL works the same way (Neon, Supabase, Render): paste their URL as `DATABASE_URL`.

## 6. The AI engines

The app asks AI assistants the questions customers ask, and reads the answers. Three engines
are connected (`server/src/services/engineService.js`), all free or with a free option:

| Engine | Cost | How to turn it on |
|---|---|---|
| **Local AI** (Ollama, `qwen3.5:4b`) | Free, runs on this computer | Install Ollama, `ollama pull qwen3.5:4b` |
| **Gemini** (`gemini-2.5-flash`) | Free tier (about 10 calls a minute) | Get a key at https://aistudio.google.com/apikey, put it in `server/.env` as `GEMINI_API_KEY=`. It **searches Google** before answering and shows the pages it used; `GEMINI_SEARCH=off` turns that off |
| **Claude** | Paid per call | `ANTHROPIC_API_KEY=` in `server/.env` |

ChatGPT and Perplexity need paid keys; Google AI Overviews and Copilot have no public API.
The sample office shows them with made-up answers, labelled *Sample*.
The local model is small and invents facts: use it to try the product, not as a real measurement.

## 7. Weekly checks and the Monday briefing email

Every **Monday at 07:00** (server time) the API asks every tracked question to every available
engine, 3 times each (answers vary), and stores each answer. When the check finishes, the
briefing (headline, numbers, top 3 tasks) is emailed to everyone on the business's team.

- Start one by hand: phone booth → **Weekly check** → *Ask the engines now*. A bar shows progress.
- If the API was off on Monday, the check starts as soon as it is back on.
- Sample offices are never checked on a schedule (their data is a demo).
- Change the day, hour or number of answers in `server/.env` (`WEEKLY_CHECK_DAY`, `WEEKLY_CHECK_HOUR`, `WEEKLY_RUNS_PER_PROMPT`), or turn it off with `WEEKLY_CHECKS=off`.

**Emails.** With no mail server set, nothing is sent: each email is saved as a web page in
`server/.data/outbox/`. Double-click one to see it exactly as it would arrive. To really send,
fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` in `server/.env` (Gmail works with an
[app password](https://myaccount.google.com/apppasswords): `smtp.gmail.com`, port `465`).
The newsletter pigeon on the website saves addresses in the `NewsletterSubscriber` table and sends
one welcome email.

## 8. Other useful commands

```
npm --prefix server run db:reset-local   # delete the local database (stop the app first): start with no accounts
npm --prefix server run db:sql           # after editing schema.prisma: regenerate prisma/init.sql
npm --prefix server run db:generate      # regenerate the Prisma client
npm --prefix server run test:security    # access, sign-in and remember-me checks against the running API (creates test accounts)
npm --prefix client run lint             # check the office code
npm --prefix site run lint               # check the website code
npm --prefix client run build            # production build of the office  -> client/dist
npm --prefix site run build              # production build of the website -> site/dist
ollama list                              # local AI models installed
```

## 9. Security, in short

- Passwords are hashed with scrypt; the database never holds a password.
- Signing in sets an `httpOnly`, `SameSite=Lax` session cookie (HTTPS-only if `COOKIE_SECURE=true`). Only a hash of it is stored.
- **Remember me** (on by default): you stay signed in on that device for 30 days, renewed each day you use the office, until you log out.
  Off: you are signed out when the browser closes, and never stay in longer than 12 hours. Log out always ends the session on the server.
- Two middleware files guard the API: `server/src/middleware/auth.js` (authentication: who is calling) and
  `server/src/middleware/autho.js` (authorization: may they open this business).
- Every business route checks your membership first. A business you don't belong to answers "not found", exactly like one that doesn't exist, so nobody can open a competitor's office.
- Only owners can add or remove people and verify the domain. A verified domain can't be claimed by anyone else.
- Changes must come from the app's own origin, bodies must be JSON, and sign-in is rate-limited.

## 10. Settings (`server/.env`, optional)

Copy `server/.env.example` to `server/.env`. Never commit `server/.env` (it is in `.gitignore`).

| Setting | What it does |
|---|---|
| `OLLAMA_MODEL` | Local model (default `qwen3.5:4b`) |
| `GEMINI_API_KEY` | Turn on Gemini (free tier) for the booth and the weekly checks |
| `ANTHROPIC_API_KEY` | Turn on Claude (paid per call) |
| `WEEKLY_CHECK_DAY`, `WEEKLY_CHECK_HOUR` | When the weekly check runs (default Monday, 7) |
| `WEEKLY_RUNS_PER_PROMPT` | Answers per question per engine in a check (default 3) |
| `WEEKLY_CHECKS=off` | No automatic checks (the button still works) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Send emails for real. Empty = saved to `server/.data/outbox/` |
| `DATABASE_URL` | A real PostgreSQL server instead of the embedded one |
| `REQUIRE_VERIFICATION=true` | No "Skip for now": an office opens only after the DNS check passes |
| `ALLOWED_ORIGINS` | Pages allowed to send changes (default: the office and the website on localhost) |

## Troubleshooting

- **"Port 5173/5174/4000 is already in use"**: an old run is still open. Close that terminal (or the `.bat` window) and run again.
- **Blank page after pulling changes**: run the three install commands again, then restart.
- **Phone booth says the engine is unavailable**: open the Ollama app and check `ollama list` shows `qwen3.5:4b`.
- **"No engine can answer right now" on Ask the engines now**: same fix, or add `GEMINI_API_KEY`.
- **Website shows "Could not reach the server"**: the website's words come from the API, so start everything with `npm --prefix site run dev`.
- **Forgot a test password**: `npm --prefix server run db:reset-local` (stop the app first) and sign up again.
