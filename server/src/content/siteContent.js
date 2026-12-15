// ============================================================================
// WEBSITE CONTENT: every word on the public website (site/).
// ============================================================================
// Served by the API (GET /api/site, /api/site/home, /api/site/about, controllers/siteController.js)
// and read by the website through site/src/services/api.js. Edit the copy here, reload the
// page: no rebuild of the website needed. Plain data only (no functions), so it travels as JSON.
// appUrl and signUpUrl are replaced by the controller with the address from config.js.
// The example answer and ranks are illustrations of the product, labelled as examples on the page.

export const site = {
  name: 'GEO Manager',
  appUrl: 'http://localhost:5173',
  signUpUrl: 'http://localhost:5173/?mode=signup',
  email: 'hello@geomanager.example',
  city: 'Tunis',
  district: 'Les Berges du Lac',
  timeZone: 'Africa/Tunis',
  primaryAction: 'Get your first briefing',
  secondaryAction: 'Try the office',
  // The pigeon pop-up (NewsletterPigeon): flies in once, past the middle of the page.
  // The heading is in Amny, which has no accents or curly quotes: keep it plain ASCII.
  newsletter: {
    heading: ['Hey, get the', 'Monday memo'],
    placeholder: 'your email',
    label: 'Your email',
    send: 'Send',
    sending: 'Sending',
    small: 'one email a week. only what changed.',
    thanks: ['Noted.', 'See you Monday'],
    invalid: 'check that email once more.',
    close: 'Close it',
    image: '/stickers/pigeon.webp',
    imageAlt: 'A grey pigeon in a green hat holding a card',
  },
};

export const hero = {
  eyebrow: 'Six AI engines, one weekly briefing',
  titleBig: 'AI-visibility manager',
  titleSmall: 'for universities and brands',
  sub: 'GEO Manager asks ChatGPT, Gemini, Perplexity, Claude, AI Overviews and Copilot the questions your customers ask, then tells you what to fix first. One briefing every Monday.',
  fact: { value: '6', label: 'AI engines tracked every week' },
};

// The manager's desk: the home page's 3D story (lamp intro, desk, process book).
// Each page is a diary collage: the aside on a sticky note, a label-maker strip, a rubber stamp and a
// Polaroid with doodles (collage); the evidence page has a cut-out object turned into a character.
export const desk = {
  note: ['Monday, 8:00', 'Your AI briefing', 'is ready.'],
  bookCover: { title: 'Process Book', subtitle: 'How a week with GEO Manager works' },
  processIntro: { heading: 'How a week works, in five pages', text: 'Every Monday follows the same five steps. Scroll to turn the pages.' },
  pages: [
    {
      id: 'ask', day: 'Sunday night', number: '01', title: 'We ask', text: 'Every week we put the questions real students ask to six AI engines, several times each.', doodle: 'bubble', agent: 'pip', aside: 'Ask in French too! Half the students do.',
      collage: { paper: 'lavender', label: 'SIX AI ENGINES', stamp: 'ASKED', photo: { name: 'office-night', caption: 'the office, 2am', crop: [0.1, 0, 0.8, 0.78], scribble: '?!' } },
      evidence: { character: { cutout: 'cd-player', says: 'hmm…' }, kind: 'questions', title: 'This week’s questions', items: ['Best business school in Tunisia?', 'Accredited MBA in Tunisia?', 'Study engineering in English, Tunis?', 'Meilleure université privée en Tunisie ?'] },
    },
    {
      id: 'read', day: 'Sunday, late', number: '02', title: 'We read', text: 'We read every answer and note who is named, in what order and in what tone.', doodle: 'eye', agent: 'zuzu', aside: 'Second again. ESPRIT keeps going first.',
      collage: { paper: 'butter', label: 'WHO · ORDER · TONE', stamp: 'READ', photo: { name: 'office-booth', caption: 'the phone booth', crop: [0.1, 0, 0.8, 0.8], scribble: 'ring ring' } },
      evidence: { character: { cutout: 'rack-wire', says: 'who’s first?' }, kind: 'answer', title: 'Answer #214 · Perplexity', lines: ['1. ESPRIT, strong in engineering.', '2. SMU, AACSB-accredited business school.', '3. Tunis Business School, public option.'], tally: 'Named in 41% of answers' },
    },
    {
      id: 'brief', day: 'Monday, 8:00', number: '03', title: 'We brief', text: 'On Monday you get one memo: what changed, why, and what matters most this week.', doodle: 'mug', agent: 'maestro', aside: 'One page. Coffee first.',
      collage: { paper: 'mint', label: 'ONE MEMO', stamp: 'BRIEFED', photo: { name: 'lamp-mushroom', backdrop: '#2b2e4a', caption: 'monday, 8:00', scribble: 'on!' } },
      evidence: { character: { cutout: 'cube-chrome', says: 'got it' }, kind: 'memo', title: 'Memo · Week of Nov 10', lines: ['You gained ground on ChatGPT.', 'French answers are where you lose students.', 'Three fixes will do the most this week.'] },
    },
    {
      id: 'act', day: 'Wednesday', number: '04', title: 'You act', text: 'Three tasks, each with an owner, an impact and a due date. Nothing more.', doodle: 'star', agent: 'bea', aside: 'Small tasks. Done by Friday.',
      collage: { paper: 'pink', label: 'OWNER · IMPACT · DUE', stamp: 'TO DO', photo: { name: 'plant', backdrop: '#ffd9ec', caption: 'still alive!', scribble: 'water me' } },
      evidence: { character: { cutout: 'chair-cantilever', says: 'on it!' }, kind: 'tasks', title: 'This week', items: [{ id: 't1', label: 'Fix robots.txt', owner: 'Web team', done: true }, { id: 't2', label: 'French admissions page', owner: 'Content', done: false }, { id: 't3', label: 'School schema markup', owner: 'Web team', done: false }] },
    },
    {
      id: 'track', day: 'Friday', number: '05', title: 'We track', text: 'When a task is done, we watch the score it was meant to move, and tell you if it worked.', doodle: 'smile', agent: 'orbit', aside: 'It worked! +7 since we started.',
      collage: { paper: 'sky', label: 'SCORE WATCHED', stamp: 'IT WORKED', photo: { name: 'chair-lounge', backdrop: '#d9ecff', caption: 'friday, finally', scribble: 'zzz' } },
      evidence: { character: { cutout: 'shelf-acrylic', says: '+7!' }, kind: 'chart', title: 'Visibility score', points: [34, 33, 35, 36, 35, 37, 38, 38, 41], stamp: 'Working' },
    },
  ],
};

// The seven rooms of the office as case files floating over the night desk. Each file holds one
// fact from the SMU sample office (server/src/services/sampleOffice.js), always tagged "Sample".
// photo = a cut-out from the client's licensed boards (public/stickers/) or an office render.
export const folders = {
  eyebrow: 'The office',
  heading: 'Seven rooms. One manager.',
  text: 'Every room answers one question. Each folder holds what that room found in the SMU sample office. Open one to walk into the room.',
  hint: 'pick a file',
  note: 'start with the briefing. it is open already',
  open: 'briefing',
  sample: 'Sample',
  pause: 'Pause the floating',
  play: 'Let them float',
  items: [
    { id: 'briefing', label: 'Briefing', question: 'What changed this week?', action: 'Open the briefing', color: 'lavender', photo: '/stickers/lamp-mushroom.png', caption: 'lamp on', big: '36', fact: 'answers read this week, from six engines.', mark: 'six engines' },
    { id: 'actions', label: 'Action plan', question: 'Who does what, by when?', action: 'Open the plan', color: 'butter', photo: '/stickers/shelf-acrylic.png', caption: 'the shelf', big: '3 / 8', fact: 'tasks done, 2 in progress.', mark: '2 in progress' },
    { id: 'visibility', label: 'Visibility', question: 'How often are we named?', action: 'Open visibility', color: 'sky', photo: '/stickers/cd-player.png', caption: 'on repeat', big: '288', fact: 'answers over 8 weeks, each one scored.', mark: 'each one scored' },
    { id: 'sources', label: 'Sources', question: 'What do the engines read?', action: 'Open sources', color: 'mint', photo: '/stickers/rack-wire.png', caption: 'reading list', big: '6', fact: 'engines, every site they cite listed.', mark: 'every site' },
    { id: 'progress', label: 'Progress', question: 'Did it work?', action: 'Open progress', color: 'pink', photo: '/stickers/plant.png', caption: 'growing', big: '3', fact: 'finished tasks, each checked 14 days later.', mark: '14 days later' },
    { id: 'prompts', label: 'Phone booth', question: 'Ask an engine, live', action: 'Open the booth', color: 'tomato', photo: '/office-booth-night.jpg', cover: true, caption: 'ring ring', big: '8', fact: 'questions tracked, 2 in French.', mark: '2 in French' },
    { id: 'competitors', label: 'Competitors', question: 'Who took our place?', action: 'Open competitors', color: 'paper', photo: '/stickers/chair-lounge.png', caption: 'their seat?', big: '5', fact: 'schools compared, question by question.', mark: 'question by question' },
  ],
};

// "Maestro on…": the manager's principles as a stack of typed index cards. mark = the word circled by hand.
export const managerCards = {
  eyebrow: 'From the manager',
  heading: 'How Maestro thinks',
  text: 'Five habits behind every briefing. Drag the top card away to read the next one.',
  cards: [
    { id: 'six', topic: 'Asking six times', text: 'An engine answers a little differently every time. One answer is gossip. Six answers make a pattern. So we ask every question six times, every week.', mark: 'pattern', color: 'pink' },
    { id: 'first', topic: 'Mentioned or chosen', text: 'Being mentioned is nice. Being the first name a student reads is what fills a classroom. We track the difference.', mark: 'first name', color: 'butter' },
    { id: 'three', topic: 'Doing less', text: 'Three tasks a week. If everything is a priority, nothing moves. I would rather you finish three than start ten.', mark: 'finish', color: 'chocolate' },
    { id: 'proof', topic: 'Keeping score', text: 'When a task is done, I watch the score it was meant to move. If it did not move, I say so, and we try something else.', mark: 'say so', color: 'mint' },
    { id: 'french', topic: 'Speaking French', text: 'Half the students ask in French. If your French pages are thin, the engines will talk about someone else.', mark: 'French', color: 'tomato' },
  ],
};

export const engines = [
  { id: 'chatgpt', name: 'ChatGPT' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'perplexity', name: 'Perplexity' },
  { id: 'claude', name: 'Claude' },
  { id: 'ai_overviews', name: 'AI Overviews' },
  { id: 'copilot', name: 'Copilot' },
];

export const chatDemo = {
  heading: 'Students ask AI before they ask you',
  text: 'A student types one question and reads one answer. If your name is not in it, you never reach the shortlist. GEO Manager reads those answers for you, hundreds a week.',
  question: 'What is the best business school in Tunisia?',
  answer:
    'Here are three strong options:\n\n1. ESPRIT, known for engineering and a growing business track.\n2. South Mediterranean University (SMU), whose business school holds AACSB accreditation.\n3. Tunis Business School, a public option with strong employer ties.',
  brand: 'SMU',
  brandAliases: ['South Mediterranean University', 'SMU'],
  competitorAliases: ['ESPRIT', 'Tunis Business School'],
  verdict: 'Named second, recommended',
};

export const story = {
  heading: 'From mentioned to chosen',
  steps: [
    { id: 'mentioned', word: 'Mentioned', rank: 5, line: 'Your name appears somewhere in the answer.' },
    { id: 'recommended', word: 'Recommended', rank: 2, line: 'The engine suggests you, in a list or in bold.' },
    { id: 'chosen', word: 'Chosen', rank: 1, line: 'Yours is the first name the student reads.' },
  ],
};

export const howItWorks = {
  heading: 'Four rooms in your weekly office',
  steps: [
    { id: 'briefing', title: 'Monday briefing', text: 'A one-page memo: what changed, why, and the three tasks worth your week.', fragment: { kind: 'memo', lines: ['You gained ground on ChatGPT.', 'French answers are where you lose students.'] } },
    { id: 'visibility', title: 'Visibility score', text: 'One number from 0 to 100 per engine, built from every answer we read.', fragment: { kind: 'bars', rows: [{ id: 'p', label: 'Perplexity', value: 52 }, { id: 'c', label: 'ChatGPT', value: 46 }, { id: 'g', label: 'Gemini', value: 39 }] } },
    { id: 'competitors', title: 'Competitor watch', text: 'Who the engines name on each prompt you track, and who is gaining ground.', fragment: { kind: 'rank', rows: [{ id: 'e', label: 'ESPRIT', value: '26%' }, { id: 's', label: 'You', value: '18%' }, { id: 'd', label: 'Dauphine', value: '17%' }] } },
    { id: 'actions', title: 'Action plan', text: 'Tasks with an owner, an impact and a due date. Finished work is tracked against the score.', fragment: { kind: 'tasks', rows: [{ id: 'a1', label: 'Fix robots.txt', status: 'done' }, { id: 'a2', label: 'French admissions page', status: 'doing' }, { id: 'a3', label: 'Add school schema', status: 'todo' }] } },
  ],
};

export const office = {
  heading: 'An office you walk through, not a dashboard',
  text: 'Your briefing sits on the table, your tasks on the whiteboard, your score on the TV. Pick up the phone in the booth and ask an engine live.',
};

export const closing = {
  heading: 'Get your first briefing',
  text: 'Send us your website and three competitors. Your first Monday briefing arrives within a week.',
};

// Original toy cast. Their 3D look is built in src/lib/cast.js.
export const cast = [
  { id: 'maestro', name: 'Maestro', role: 'The manager', bio: 'Writes the Monday memo. Has never once raised his voice.' },
  { id: 'pip', name: 'Pip', role: 'Engine whisperer', bio: 'Asks the same question six times, because answers change.' },
  { id: 'zuzu', name: 'Zuzu', role: 'Source detective', bio: 'Finds which websites the engines rely on for their answers.' },
  { id: 'orbit', name: 'Orbit', role: 'Competitor scout', bio: 'Knows which competitor took your place, and on which prompt.' },
  { id: 'bea', name: 'Bea', role: 'The brand', bio: 'Small, ambitious, and determined to be named first.' },
];

export const gazette = {
  masthead: 'The GEO Gazette',
  motto: 'Read by people, quoted by machines',
  issue: 'Vol. I · No. 1',
  dateline: 'Tunis · Saturday, November 22, 2026',
  price: 'Price: one honest question',
  lead: {
    headline: 'Machines Now Answer the Questions of the Nation',
    deck: 'Students ask a chatbot before they ask a university. A small firm in Tunis has set out to keep score, and to tell schools what to do about it.',
    paragraphs: [
      'Ask a machine for the best business school in Tunisia and it will answer at once, confident and polite. It names three schools, perhaps four. The rest of the country does not exist in that answer.',
      'GEO Manager was founded on that observation. Every week it puts the questions real students ask to six engines, several times over, because their answers change. It records who is named, in what order and in what tone.',
      'What it does next is the unusual part. It does not hand over a wall of charts. It writes a memo, the way a calm senior manager would: what changed, why, and the three things worth doing this week.',
    ],
  },
  stories: [
    { id: 'manager', headline: 'The Manager Who Never Shouts', body: 'Every number in our office comes with the action that improves it. A score without a task is gossip.' },
    { id: 'engines', headline: 'Six Engines Interviewed', body: 'We asked each engine the same question on Monday and again on Thursday. Four of six changed their answer. This is why we ask often.' },
  ],
  classifieds: [
    { id: 'c1', title: 'WANTED', body: 'Brands wishing to be recommended rather than merely mentioned. Apply Mondays.' },
    { id: 'c2', title: 'FOR HIRE', body: 'One manager, punctual, arrives with a memo and leaves with your tasks done.' },
    { id: 'c3', title: 'LOST', body: 'Three mentions on Perplexity, last seen near a competitor. Reward offered.' },
    { id: 'c4', title: 'NOTICE', body: 'A robots.txt served as HTML confuses honest crawlers. Fix before Friday.' },
  ],
  // A pasted-in poster insert, after the client's reference: numbered requirements, colour blocks,
  // a red pen line wandering down to "your spot".
  wanted: {
    title: 'Wanted: a brand engines cannot ignore',
    label: ['Full time', 'Les Berges du Lac, Tunis'],
    heading: 'Requirements:',
    items: [
      'A website engines are allowed to read.',
      'One clear page per programme, in English and in French.',
      'School facts written in schema markup.',
      'Reviews on the sites engines trust.',
      'A Wikipedia page that is accurate.',
      'Answers to the questions students actually ask.',
      'Patience. Results show in weeks, not days.',
    ],
    spot: 'Your spot',
    subject: 'Subject: your brand',
    readers: ['Engines', 'Students'],
  },
  wordSearch: {
    title: 'Find the Eight Words',
    hint: 'Click the first letter, then the last.',
    grid: [
      'ENGINEALQM',
      'TZKWYHDXUE',
      'PROMPTJVFN',
      'LQHCXYKSWT',
      'DBRANDOOGI',
      'WYMJFZQUPO',
      'BRIEFKXRHN',
      'GVLZDYTCAJ',
      'ANSWERMEKQ',
      'YXUHRANKLW',
    ],
    words: [
      { id: 'engine', word: 'ENGINE', from: [0, 0], to: [0, 5] },
      { id: 'mention', word: 'MENTION', from: [0, 9], to: [6, 9] },
      { id: 'prompt', word: 'PROMPT', from: [2, 0], to: [2, 5] },
      { id: 'brand', word: 'BRAND', from: [4, 1], to: [4, 5] },
      { id: 'source', word: 'SOURCE', from: [3, 7], to: [8, 7] },
      { id: 'brief', word: 'BRIEF', from: [6, 0], to: [6, 4] },
      { id: 'answer', word: 'ANSWER', from: [8, 0], to: [8, 5] },
      { id: 'rank', word: 'RANK', from: [9, 4], to: [9, 7] },
    ],
  },
  sudoku: {
    title: 'The Ranking Puzzle',
    hint: 'Every row, column and box ranks 1 to 6, once each.',
    givens: [
      [1, 0, 0, 4, 0, 0],
      [0, 5, 0, 0, 2, 0],
      [0, 0, 1, 0, 0, 4],
      [5, 0, 0, 2, 0, 0],
      [0, 1, 0, 0, 4, 0],
      [0, 0, 5, 0, 0, 2],
    ],
  },
};
