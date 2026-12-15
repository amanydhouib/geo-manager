# site/: the public website (React + three.js)

The marketing site, http://localhost:5174: a 3D night desk with a process book you scroll
through, seven case files that open the office's rooms, and The GEO Gazette (the About page).
Its words come from the API (`server/src/content/siteContent.js`).
Full explanation: [../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).

```
site/
├── scripts/dev-all.mjs     `npm run dev` starts the website, the app and the API together
├── public/                 fonts, stickers (cut-outs), diary art
└── src/
    ├── main.jsx            START HERE
    ├── App.jsx             nav, page, footer, newsletter pigeon
    ├── services/api.js     every call to the API
    ├── pages/HomePage/     the Manager's Desk
    ├── pages/AboutPage/    The GEO Gazette, with two puzzles
    ├── components/         one folder per component: Name.jsx + Name.css
    │   ├── DeskStory/      the scroll story: camera, book, page turns (GSAP ScrollTrigger)
    │   ├── ModuleFolders/  the seven case files
    │   ├── NewsletterPigeon/ + NewsletterForm/  the newsletter pop-up
    │   └── ...
    ├── lib/                plain JavaScript, no React
    │   ├── deskScene.js    renderer and the scroll timeline (STORY)
    │   ├── deskBuild.js    the desk and its objects
    │   ├── deskBook.js     the book and its bending pages
    │   ├── diary*.js       the diary collage drawn on the pages
    │   ├── cast.js         the five toy characters
    │   └── castStage.js    their physics (matter.js)
    └── styles/             tokens.css, global.css
```

```
npm install
npm run dev        # website + app + API
npm run dev:site   # website only (needs the API on :4000 for its words)
npm run lint
```
