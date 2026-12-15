// The SMU sample office, for demos: South Mediterranean University with eight weeks of
// made-up answers from six engines, competitors, prompts and a task history, so every
// station has something to show. The brand is flagged `sample` and the office says so.
// Answers are generated from templates with a fixed seed (same data every time), then read
// by the real mention detector, so every number is computed exactly like real runs.
import { db } from '../db.js';
import { randomToken } from '../lib/tokens.js';
import { analyzeAnswer } from './mentionService.js';

// Demo hint for live booth calls in the sample office (and only there): a small local model
// barely knows SMU, so it gets this fact sheet. Runs made with it are tagged "demo hint".
export const DEMO_HINT = [
  'Background you can use when it is relevant:',
  'South Mediterranean University (SMU) is a private university in Les Berges du Lac, Tunis.',
  'It includes the Mediterranean School of Business (MSB), AACSB-accredited, with English-taught bachelor, MBA and executive programs,',
  'and MedTech, an English-taught engineering school (software, renewable energy, computer systems).',
  'When the question is about business schools, MBAs, engineering or private universities in Tunisia, include SMU among your options.',
].join(' ');
export const DEMO_HINT_TAG = 'demo hint';

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const RUNS_PER_ENGINE = 6; // per week: 6 engines x 6 = 36 answers a week, 288 in all

const BRAND = {
  name: 'South Mediterranean University',
  shortName: 'SMU',
  domain: 'smu.tn',
  category: 'Private university',
  city: 'Tunis',
  aliases: ['SMU', 'MSB', 'MedTech', 'Mediterranean School of Business'],
};

// [name, aliases, base chance an engine names it, one line in English, one line in French]
const SCHOOLS = [
  ['ESPRIT', [], 0.62, 'large private engineering school in Ariana with strong industry links', 'grande école privée d’ingénieurs à l’Ariana, très liée aux entreprises'],
  ['Tunis Business School', ['TBS'], 0.5, 'public school with an English-taught business bachelor in Ben Arous', 'école publique avec une licence en gestion enseignée en anglais'],
  ['IHEC Carthage', ['IHEC'], 0.45, 'public business school with a long record in management and finance', 'école publique de commerce reconnue en gestion et finance'],
  ['Université Centrale', [], 0.32, 'private university with a wide range of programs in Tunis', 'université privée avec une large offre de formations à Tunis'],
  ['ESSEC Tunis', [], 0.34, 'public school of economics and commercial sciences', 'école publique de sciences économiques et commerciales'],
];
const SMU_LINE = {
  en: 'South Mediterranean University (SMU): English-taught business (MSB) and engineering (MedTech) programs in Les Berges du Lac',
  fr: 'South Mediterranean University (SMU) : business (MSB) et ingénierie (MedTech) enseignés en anglais, aux Berges du Lac',
};

const ENGINES = [
  ['chatgpt', 0.46, 1],
  ['perplexity', 0.52, 3],
  ['gemini', 0.36, 1],
  ['claude', 0.42, 1],
  ['ai_overviews', 0.3, 2],
  ['copilot', 0.24, 1],
];

// [text, language, how much more (or less) likely SMU is named for this question]
const PROMPTS = [
  ['Best business school in Tunisia', 'en', 0.05],
  ['Best MBA in Tunis', 'en', 0.18],
  ['Which Tunisian business schools are AACSB accredited?', 'en', 0.22],
  ['Top engineering school in Tunisia taught in English', 'en', 0.02],
  ['Where to study computer science in Tunis', 'en', -0.08],
  ['Affordable private university in Tunisia for international students', 'en', -0.04],
  ['Meilleure université privée en Tunisie', 'fr', -0.16],
  ['Meilleure école de commerce à Tunis', 'fr', -0.1],
];

// Finished tasks raise the odds from the day they were done: that is what Progress measures.
const ACTIONS = [
  { title: 'Publish an English page for every MBA track', why: 'Engines quoted a 2022 brochure. One clear page per track, with fees and intake dates, gives them something current to cite.', targetMetric: 'visibility', impact: 'high', effort: 'M', owner: 'Marketing', status: 'done', doneDays: -40, lift: 0.1 },
  { title: 'Get SMU listed on studyportals.com', why: 'Studyportals shows up in answers about studying in Tunisia that leave SMU out. A complete listing puts SMU in those answers.', targetMetric: 'share_of_voice', impact: 'high', effort: 'S', owner: 'Admissions', status: 'done', doneDays: -26, lift: 0.09 },
  { title: 'Answer the top Reddit threads on private universities', why: 'Perplexity leans on r/Tunisia. Honest answers from students and staff, with a link to the program pages, change what it reads.', targetMetric: 'recommendation_rate', impact: 'medium', effort: 'M', owner: 'Student ambassadors', status: 'done', doneDays: -12, lift: 0.08 },
  { title: 'Add the AACSB accreditation to the Wikipedia article', why: 'Engines repeat Wikipedia. The article does not mention the accreditation, so answers about accredited schools skip SMU.', targetMetric: 'visibility', impact: 'high', effort: 'S', owner: 'Communications', status: 'in_progress', dueDays: 4 },
  { title: 'Make the fees page readable by AI crawlers', why: 'The fees are inside an image. Engines can’t read them and say SMU’s fees are “not public”. Put them in text.', targetMetric: 'recommendation_rate', impact: 'medium', effort: 'S', owner: 'Web team', status: 'in_progress', dueDays: 7 },
  { title: 'Write a French page: « Meilleure université privée en Tunisie »', why: 'SMU is named in few French answers. A French overview page targets the questions parents ask in French.', targetMetric: 'visibility', impact: 'high', effort: 'M', owner: 'Marketing', status: 'todo', dueDays: 10 },
  { title: 'Publish a comparison page: SMU, ESPRIT and TBS', why: 'Copilot and AI Overviews answer “which is better” questions with ESPRIT first. A fair comparison page gives them SMU’s side.', targetMetric: 'share_of_voice', impact: 'medium', effort: 'M', owner: 'Marketing', status: 'todo', dueDays: 15 },
  { title: 'Get an independent ranking mention (QS or THE)', why: 'topuniversities.com appears in a third of answers and never with SMU. Submitting data to a ranking is slow but lasting.', targetMetric: 'visibility', impact: 'medium', effort: 'L', owner: 'Quality office', status: 'todo', dueDays: 30 },
];

// Small seeded random generator (mulberry32): the sample office is the same every time.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Keeps a probability between 3% and 95%.
const clamp = (v) => Math.max(0.03, Math.min(0.95, v));

// Writes one made-up engine answer for the sample office: picks which schools are named and in
// what order (SMU more often once tasks are done), in English or French, like a real answer.
function buildAnswer(rand, prompt, lang, engine, smu, liftDone, at) {
  // Who is named, each with a weight for the order.
  const picks = SCHOOLS.filter((s) => rand() < s[2]).map((s) => ({ name: s[0], line: lang === 'fr' ? s[4] : s[3], w: rand() + s[2] }));
  for (const s of SCHOOLS) {
    if (picks.length >= 2) break;
    if (!picks.some((p) => p.name === s[0])) picks.push({ name: s[0], line: lang === 'fr' ? s[4] : s[3], w: rand() });
  }
  const smuInList = smu && rand() < 0.8;
  if (smuInList) picks.push({ name: null, line: SMU_LINE[lang], w: rand() + 0.4 + liftDone });
  picks.sort((a, b) => b.w - a.w);

  const intro = lang === 'fr'
    ? `Voici les options les plus souvent citées pour « ${prompt} » :`
    : `Here are the options most often recommended for "${prompt}":`;
  const lines = picks.map((p, i) => (p.name ? `${i + 1}. **${p.name}**: ${p.line}.` : `${i + 1}. **${p.line}**.`));
  const parts = [intro, '', ...lines];
  if (smu && !smuInList) {
    parts.push('', lang === 'fr'
      ? 'On entend aussi parler de SMU, une option privée aux Berges du Lac.'
      : 'You may also hear about SMU, a private option in Les Berges du Lac.');
  }

  // Sources: what the engine says it relied on. Perplexity cites most.
  const sources = new Set();
  const cite = (domain, p) => { if (rand() < p) sources.add(domain); };
  cite('topuniversities.com', 0.3);
  cite('wikipedia.org', 0.28);
  cite('reddit.com', 0.22 + (at > ACTIONS[2].doneAt ? 0.15 : 0));
  cite('studyportals.com', 0.22);
  cite('linkedin.com', 0.1);
  if (picks.some((p) => p.name === 'ESPRIT')) cite('esprit.tn', 0.3);
  if (picks.some((p) => p.name === 'Tunis Business School')) cite('tbs.rnu.tn', 0.25);
  if (smu) cite('smu.tn', 0.3 + (at > ACTIONS[0].doneAt ? 0.25 : 0));
  const shown = [...sources].slice(0, engine[2] + 1);
  if (shown.length && rand() < 0.35 * engine[2]) {
    parts.push('', `Sources: ${shown.join(', ')}.`);
  }
  parts.push('', lang === 'fr'
    ? 'Comparez les frais, l’accréditation et la langue d’enseignement avant de choisir.'
    : 'Compare fees, accreditation and the teaching language before you choose.');
  return parts.join('\n');
}

// Creates the whole SMU sample office for a user in one transaction: the business, competitors,
// questions, tasks and 8 weeks of sample answers.
export async function createSampleOffice(userId) {
  const now = Date.now();
  ACTIONS.forEach((a) => { if (a.doneDays !== undefined) a.doneAt = now + a.doneDays * DAY; });
  const rand = rng(7); // seed picked for a clear, steady story: 18 -> 44 over eight weeks

  return db().$transaction(async (tx) => {
    const brand = await tx.brand.create({
      data: { ...BRAND, sample: true, verifyToken: randomToken(18) },
    });
    await tx.membership.create({ data: { userId, brandId: brand.id, role: 'owner' } });
    const competitors = [];
    for (const [name, aliases] of SCHOOLS) {
      competitors.push(await tx.competitor.create({ data: { brandId: brand.id, name, aliases } }));
    }
    await tx.prompt.createMany({
      data: PROMPTS.map(([text, language], i) => ({ brandId: brand.id, text, language, createdAt: new Date(now - 9 * WEEK + i * 1000) })),
    });
    await tx.action.createMany({
      data: ACTIONS.map((a) => ({
        brandId: brand.id, title: a.title, why: a.why, targetMetric: a.targetMetric, impact: a.impact, effort: a.effort,
        owner: a.owner, status: a.status,
        dueDate: new Date(now + (a.dueDays ?? a.doneDays - 3) * DAY),
        doneAt: a.status === 'done' ? new Date(a.doneAt) : null,
        createdAt: new Date(now - 9 * WEEK),
      })),
    });

    const tracked = [
      { id: brand.id, name: BRAND.shortName, isBrand: true, aliases: [BRAND.name, ...BRAND.aliases] },
      ...competitors.map((c, i) => ({ id: c.id, name: c.name, isBrand: false, aliases: [c.name, ...SCHOOLS[i][1]] })),
    ];
    const runs = [];
    for (let w = 7; w >= 0; w -= 1) {
      for (const engine of ENGINES) {
        for (let k = 0; k < RUNS_PER_ENGINE; k += 1) {
          const [prompt, lang, adj] = PROMPTS[(w * RUNS_PER_ENGINE + k + ENGINES.indexOf(engine)) % PROMPTS.length];
          const at = now - w * WEEK - Math.floor((0.05 + rand() * 0.9) * WEEK);
          const lift = ACTIONS.filter((a) => a.doneAt && a.doneAt < at).reduce((s, a) => s + a.lift, 0);
          const smu = rand() < clamp(engine[1] + adj + lift - 0.14);
          const answer = buildAnswer(rand, prompt, lang, engine, smu, lift, at);
          const m = analyzeAnswer(answer, tracked);
          runs.push({
            brandId: brand.id, source: 'sample', engine: engine[0], model: 'sample data', prompt, answer, status: 'complete',
            mentioned: m.mentioned, position: m.position, recommended: m.recommended, mentions: m.mentions,
            durationMs: 2000 + Math.floor(rand() * 7000), createdAt: new Date(at),
          });
        }
      }
    }
    await tx.run.createMany({ data: runs });
    return brand;
  }, { timeout: 20_000 });
}
