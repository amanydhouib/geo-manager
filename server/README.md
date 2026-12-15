# server/: the backend (Node.js + Express + PostgreSQL)

The API on http://localhost:4000. Everything the website and the app need goes through it.
Full explanation with diagrams: [../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).

```
server/
├── prisma/
│   ├── schema.prisma      every table, commented (the database's single source of truth)
│   └── init.sql           the same tables as SQL, for the embedded database (npm run db:sql)
├── scripts/
│   ├── db-show.mjs        print tables and rows (npm run db:show)
│   └── security-check.mjs end-to-end access tests against the running API
└── src/
    ├── index.js           START HERE: middleware order, routes, background work
    ├── config.js          public addresses (the office, allowed origins)
    ├── db.js              Prisma: a real PostgreSQL server, or the embedded one in .data/
    ├── routes/            URLs only: auth.js, brands.js, public.js (website + newsletter)
    ├── controllers/       read the request, validate, answer
    ├── services/          the real work
    │   ├── engineService.js   ask an AI engine (local Ollama, Gemini, Claude)
    │   ├── mentionService.js  read an answer: who is named, in what order, recommended?
    │   ├── insights.js        every office number, computed from stored answers
    │   ├── weeklyCheck.js     the queue: every question to every engine, in the background
    │   ├── scheduler.js       starts the weekly checks on Monday morning
    │   ├── emailService.js    send an email (SMTP) or save it to .data/outbox/
    │   ├── briefingEmail.js   the Monday briefing email
    │   ├── sources.js         which websites the engines cite
    │   ├── progress.js        before / after each finished task
    │   ├── sampleOffice.js    the labelled SMU demo office
    │   └── ...                brands, runs, starter tasks
    ├── content/siteContent.js every word on the public website
    ├── middleware/        auth.js (who), autho.js (may they), security, errors, rate limits
    └── lib/               passwords (scrypt), tokens, cookies, input validation
```

## Run it

```
npm install          # once
npm run dev          # restarts when a file changes
```

Settings: copy `.env.example` to `.env` (optional; everything works without it).
The database needs nothing installed: it is created in `.data/pglite` on first start.

## Endpoints

| Method | URL | Who | What |
|---|---|---|---|
| GET | `/api/health` | anyone | engine, database and email mode |
| GET | `/api/engines` | anyone | which AI engines can answer now |
| GET | `/api/site`, `/api/site/home`, `/api/site/about` | anyone | the website's copy |
| POST | `/api/newsletter` | anyone | newsletter sign-up |
| POST | `/api/auth/signup`, `/login`, `/logout`, `/guest`, `/claim` | | accounts |
| GET | `/api/session` | | who is signed in, and their businesses |
| POST | `/api/brands`, `/api/brands/sample` | signed in | add a business / the SMU sample office |
| GET | `/api/brands/:id/briefing` `/visibility` `/competitors` `/prompts` `/actions` `/sources` `/progress` | member | the office's data |
| POST / DELETE | `/api/brands/:id/prompts`, `/competitors` | member | edit what is tracked |
| PATCH | `/api/brands/:id/actions/:actionId` | member | move a task |
| GET / POST | `/api/brands/:id/runs` | member | call history / a live call (streamed) |
| GET / POST | `/api/brands/:id/checks` | member | weekly checks / start one now |
| GET / POST / DELETE | `/api/brands/:id/members`, `/invites/:inviteId` | owner to change | the team |
| POST | `/api/brands/:id/verify` | owner | DNS ownership check |

Errors always look like `{ "error": { "code": "...", "message": "..." } }`.
