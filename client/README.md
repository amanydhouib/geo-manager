# client/: the app (React + three.js)

The product: each business gets a 3D office, http://localhost:5173. Each object in the room is a
module (the table is the Briefing, the phone booth calls the AI engines...).
Full explanation: [../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).

```
client/src/
├── main.jsx                START HERE: mounts the app
├── App.jsx                 sign in -> add a business -> verify -> the office
├── services/api.js         every call to the API (the only place with fetch)
├── components/             one folder per component: Name.jsx + Name.css
│   ├── Office/             the 3D office screen: camera = navigation
│   ├── MobileOffice/       the same rooms as cards, under 768px
│   ├── StationPanel/       the panel that slides in for a room
│   ├── WeeklyCheck/        "Ask the engines now" and the check's progress
│   └── ...                 auth forms, tables, charts, loading/error/empty states
├── pages/                  the content of each room's panel
│   ├── BriefingPage/       table: the weekly memo and the next task
│   ├── ActionPlanPage/     whiteboard: the tasks
│   ├── VisibilityPage/     TV: score over time, per engine
│   ├── SourcesPage/        pegboard: sites the engines cite
│   ├── ProgressPage/       calendar: before / after each task
│   ├── PromptsPage/        phone booth: live calls, weekly check, tracked questions
│   └── CompetitorsPage/    lounge: share of voice
├── lib/                    plain JavaScript, no React
│   ├── officeScene.js      renderer, lights, camera flights
│   ├── officeBuild.js      the room, built from shapes
│   ├── officeFurniture.js  the furniture
│   ├── officeBoards.js     live numbers drawn on the boards
│   ├── officeLayout.js     the seven stations and their camera views
│   ├── officePalettes.js   the four room palettes
│   ├── mission.js          the current objective
│   └── mentions.js         highlights names in a streaming answer
└── styles/                 tokens.css (every colour and size), global.css
```

Rules: only `useState` and `useEffect`, one component per file, tokens only (AGENTS.md §3).

```
npm install
npm run dev      # needs the API on :4000 (or run everything from site/: npm run dev)
npm run lint
```
