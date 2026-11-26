# GEO Manager

An AI-visibility manager for universities and brands. Three parts:

| Folder | What it is | Address |
|---|---|---|
| `site/` | Public website (the Manager's Desk, the folders, the GEO Gazette) | http://localhost:5174 |
| `client/` | The app: a 3D office you walk through, with the live phone booth | http://localhost:5173 |
| `server/` | The API (Express) that the phone booth calls | http://localhost:4000 |

Rules for anyone (or any AI agent) changing the code are in [AGENTS.md](AGENTS.md).

---

## 1. Install these once

1. **Node.js 22 LTS or newer** from https://nodejs.org (the "LTS" button). It includes `npm`.
   Check in a terminal: `node -v` shows `v22…` or higher.
2. **Git** from https://git-scm.com (only needed to clone from GitHub).
3. **VS Code** from https://code.visualstudio.com.
4. Optional, for the live phone booth: **Ollama** from https://ollama.com, then download the free
   local model once:
   ```
   ollama pull qwen3.5:4b
   ```
   Without Ollama everything works except the booth's Call button, which shows an error.

## 2. Get the code

Clone it (or open the folder you already have):

```
git clone https://github.com/amanydhouib/geo-manager.git
cd geo-manager
code .
```

## 3. Install the packages (once, and again after someone adds a dependency)

In VS Code open a terminal (**Terminal → New Terminal**) and run, one line at a time:

```
npm --prefix client install
npm --prefix server install
npm --prefix site install
```

## 4. Run it

```
npm --prefix site run dev
```

This one command starts all three parts. Open:

- http://localhost:5174, the website
- http://localhost:5173, the office (or click **Try the office** on the website)

Stop everything with **Ctrl+C** in the terminal. On Windows you can also double-click
`start-geo-manager.bat`.

## 5. Optional settings (`server/.env`)

The API runs without any settings. To change something, copy `server/.env.example` to
`server/.env` and edit it:

- `OLLAMA_MODEL`: another local model for the booth.
- `ANTHROPIC_API_KEY`: use Claude in the booth (paid, billed per call). Leave empty for the free local engine.
- `DATABASE_URL`: keep booth calls in PostgreSQL instead of memory, then run `npm --prefix server run db:migrate`.

Never commit `server/.env`. It is already in `.gitignore`.

## Troubleshooting

- **"Port 5173/5174/4000 is already in use"**: an old run is still open. Close the other terminal or the black windows from the `.bat`, then run again.
- **Blank office or website after pulling changes**: run the three install commands again, then restart.
- **Phone booth says the engine is unavailable**: start Ollama (open the Ollama app) and check `ollama list` shows `qwen3.5:4b`.
