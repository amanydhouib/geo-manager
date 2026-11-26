// Mock data for the whole front end.
// Shapes match the future Express endpoints (see AGENTS.md §4), so services/api.js can switch to fetch() later.
//
// Two kinds of data live here:
//   source: 'verified' -> checked on the live website (siteFindings.checkedAt says when)
//   everything else    -> DEMO metrics. Visibility numbers are illustrative until the engine-querying backend runs.

export const app = {
  name: 'GEO Manager',
  isDemo: true,
};

export const currentUser = {
  id: 'usr_01',
  name: 'Marketing team',
  initials: 'MT',
};

export const brand = {
  id: 'smu',
  name: 'South Mediterranean University',
  shortName: 'SMU',
  domain: 'smu.tn',
  website: 'https://www.smu.tn',
  location: 'Les Berges du Lac 2, Tunis, Tunisia',
  category: 'Private university',
  color: '#007ea4',
  // From smu.tn (checked 2026-11-19)
  facts: {
    students: '1500+',
    nationalities: '35+',
    alumni: '2500+',
    studyAbroadOptions: '20+',
    schools: [
      { id: 'msb', name: 'MSB — Mediterranean School of Business', url: 'https://www.smu.tn/msb' },
      { id: 'medtech', name: 'MedTech — Mediterranean Institute of Technology', url: 'https://www.smu.tn/medtech' },
      { id: 'msh', name: 'MSH — Mediterranean School of Health', url: 'https://www.smu.tn/msh' },
      { id: 'lci', name: 'LCI — Language & Culture Institute', url: 'https://www.smu.tn/lci' },
    ],
    accreditations: ['AACSB (MSB)', 'AMBA (MSB)', 'EFMD (MSB)', 'ABET (MedTech)', 'ASIIN Euro-Inf (MedTech)'],
  },
};

export const engines = [
  { id: 'chatgpt', name: 'ChatGPT' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'perplexity', name: 'Perplexity' },
  { id: 'claude', name: 'Claude' },
  { id: 'ai_overviews', name: 'AI Overviews' },
  { id: 'copilot', name: 'Copilot' },
];

export const competitors = [
  { id: 'esprit', name: 'ESPRIT', category: 'Private engineering & business school' },
  { id: 'dauphine', name: 'Paris-Dauphine Tunis', category: 'Private university (French campus)' },
  { id: 'centrale', name: 'Université Centrale', category: 'Private university' },
  { id: 'tbs', name: 'Tunis Business School', category: 'Public business school' },
  { id: 'ihec', name: 'IHEC Carthage', category: 'Public business school' },
];

export const period = {
  label: 'Week of Nov 10 – 16, 2026',
  start: '2026-11-10',
  end: '2026-11-16',
  runsThisWeek: 2160, // 60 prompts x 6 engines x 6 runs
};

// ---------- Briefing ----------

export const briefing = {
  brandId: 'smu',
  greeting: 'Good morning',
  headline: 'You gained ground on ChatGPT, but French-language answers are where you are losing students.',
  summary:
    'SMU appeared in 41% of AI answers this week, up 3 points. English prompts about accredited business schools are strong. ' +
    'In French prompts SMU is mentioned less than half as often, and Perplexity now ranks Paris-Dauphine Tunis first for ' +
    '"best business school in Tunisia". Three fixes this week will do the most for next week’s score.',
  kpis: [
    { id: 'visibility', label: 'Visibility score', value: 41, unit: '/100', delta: 3, deltaUnit: 'pts', trend: 'up', hint: 'Share of runs mentioning SMU, weighted by position and sentiment' },
    { id: 'share_of_voice', label: 'Share of voice', value: 18, unit: '%', delta: -2, deltaUnit: 'pts', trend: 'down', hint: 'SMU mentions ÷ all tracked-brand mentions' },
    { id: 'recommendation_rate', label: 'Recommended', value: 27, unit: '%', delta: 4, deltaUnit: 'pts', trend: 'up', hint: 'Runs where SMU is suggested as an answer, not just named' },
    { id: 'avg_position', label: 'Avg. position', value: 2.8, unit: '', delta: -0.3, deltaUnit: '', trend: 'up', hint: 'Average rank when recommended (lower is better)' },
    { id: 'sentiment', label: 'Positive sentiment', value: 72, unit: '%', delta: 1, deltaUnit: 'pts', trend: 'up', hint: 'Share of mentions with a positive description' },
  ],
  alerts: [
    {
      id: 'al_01',
      severity: 'high',
      engine: 'perplexity',
      title: 'Lost the #1 spot on Perplexity',
      detail: '"Best business school in Tunisia" now lists Paris-Dauphine Tunis first. SMU (MSB) moved to #2.',
      date: '2026-11-15',
    },
    {
      id: 'al_02',
      severity: 'high',
      engine: null,
      title: 'French prompts lag far behind English',
      detail: 'SMU is mentioned in 22% of French-language runs vs 49% of English runs.',
      date: '2026-11-16',
    },
    {
      id: 'al_03',
      severity: 'medium',
      engine: 'chatgpt',
      title: 'Wrong accreditation in ChatGPT answers',
      detail: 'ChatGPT says MSB holds EQUIS. smu.tn lists AACSB, AMBA and EFMD program accreditation.',
      date: '2026-11-14',
    },
    {
      id: 'al_04',
      severity: 'medium',
      engine: null,
      title: 'MSH is invisible',
      detail: 'The new Mediterranean School of Health was not mentioned in any of 216 health-education runs.',
      date: '2026-11-16',
    },
  ],
  topActionIds: ['act_01', 'act_02', 'act_03'],
};

// Weekly visibility score (0-100), last 12 weeks.
export const visibilityTrend = [
  { week: 'Aug 31', smu: 34, leader: 50, market: 29 },
  { week: 'Sep 7', smu: 33, leader: 51, market: 29 },
  { week: 'Sep 14', smu: 35, leader: 51, market: 30 },
  { week: 'Sep 21', smu: 34, leader: 52, market: 30 },
  { week: 'Sep 28', smu: 36, leader: 50, market: 30 },
  { week: 'Oct 5', smu: 35, leader: 52, market: 31 },
  { week: 'Oct 12', smu: 37, leader: 53, market: 31 },
  { week: 'Oct 19', smu: 36, leader: 52, market: 30 },
  { week: 'Oct 26', smu: 38, leader: 53, market: 31 },
  { week: 'Nov 2', smu: 38, leader: 52, market: 31 },
  { week: 'Nov 9', smu: 38, leader: 52, market: 31 },
  { week: 'Nov 16', smu: 41, leader: 52, market: 31 },
];
export const trendLeaderName = 'ESPRIT';

// Visibility score per engine this week.
export const engineBreakdown = [
  { engineId: 'perplexity', score: 52, delta: -4 },
  { engineId: 'chatgpt', score: 46, delta: 7 },
  { engineId: 'ai_overviews', score: 41, delta: 2 },
  { engineId: 'gemini', score: 39, delta: 3 },
  { engineId: 'claude', score: 35, delta: 1 },
  { engineId: 'copilot', score: 33, delta: 0 },
];

// Share of voice across the tracked set this week (sums to 100).
export const shareOfVoice = [
  { brandId: 'esprit', name: 'ESPRIT', share: 26, delta: 1, visibility: 52 },
  { brandId: 'smu', name: 'SMU', share: 18, delta: -2, visibility: 41, isBrand: true },
  { brandId: 'dauphine', name: 'Paris-Dauphine Tunis', share: 17, delta: 3, visibility: 39 },
  { brandId: 'centrale', name: 'Université Centrale', share: 15, delta: 0, visibility: 34 },
  { brandId: 'tbs', name: 'Tunis Business School', share: 13, delta: -1, visibility: 30 },
  { brandId: 'ihec', name: 'IHEC Carthage', share: 11, delta: -1, visibility: 27 },
];

// ---------- Prompts ----------

export const prompts = [
  { id: 'pr_01', text: 'Best private university in Tunisia', language: 'en', topic: 'University', mentionRate: 58, position: 2 },
  { id: 'pr_02', text: 'Best business school in Tunisia', language: 'en', topic: 'Business', mentionRate: 71, position: 2 },
  { id: 'pr_03', text: 'AACSB accredited business schools in North Africa', language: 'en', topic: 'Business', mentionRate: 83, position: 1 },
  { id: 'pr_04', text: 'Engineering school in Tunisia taught in English', language: 'en', topic: 'Engineering', mentionRate: 47, position: 3 },
  { id: 'pr_05', text: 'Accredited MBA in Tunisia', language: 'en', topic: 'Business', mentionRate: 64, position: 1 },
  { id: 'pr_06', text: 'Study in Tunisia in English as an international student', language: 'en', topic: 'International', mentionRate: 52, position: 2 },
  { id: 'pr_07', text: 'Master in business analytics Tunisia', language: 'en', topic: 'Business', mentionRate: 39, position: 3 },
  { id: 'pr_08', text: 'Cybersecurity engineering degree Tunisia', language: 'en', topic: 'Engineering', mentionRate: 21, position: 4 },
  { id: 'pr_09', text: 'Meilleure université privée en Tunisie', language: 'fr', topic: 'University', mentionRate: 24, position: 4 },
  { id: 'pr_10', text: 'Meilleure école de commerce en Tunisie', language: 'fr', topic: 'Business', mentionRate: 31, position: 3 },
  { id: 'pr_11', text: 'École d’ingénieurs privée Tunis', language: 'fr', topic: 'Engineering', mentionRate: 14, position: 5 },
  { id: 'pr_12', text: 'Formation santé simulation Tunisie', language: 'fr', topic: 'Health', mentionRate: 0, position: null },
];

// ---------- Actions (the manager's plan) ----------

export const actions = [
  {
    id: 'act_01',
    title: 'Fix robots.txt and publish a real llms.txt',
    why: 'smu.tn/robots.txt is served as an HTML page, so crawlers may not read it, and /llms.txt returns a "Page not found" page with a 200 status. AI crawlers get unclear signals about what to read.',
    targetMetric: 'visibility',
    impact: 'high',
    effort: 'S',
    owner: 'Web team',
    status: 'todo',
    dueDate: '2026-11-21',
    engines: ['chatgpt', 'perplexity', 'claude', 'gemini'],
    evidence: 'verified',
  },
  {
    id: 'act_02',
    title: 'Publish French versions of the MSB, MedTech and admissions pages',
    why: 'French prompts mention SMU in 22% of runs vs 49% in English. Engines answering in French cite French pages, and competitors have them.',
    targetMetric: 'share_of_voice',
    impact: 'high',
    effort: 'L',
    owner: 'Content team',
    status: 'in_progress',
    dueDate: '2026-12-05',
    engines: ['chatgpt', 'gemini', 'ai_overviews', 'copilot'],
    evidence: 'demo',
  },
  {
    id: 'act_03',
    title: 'Add CollegeOrUniversity schema with accreditations to every school page',
    why: 'Only the homepage has structured data (one FAQ). The MSB and MedTech pages have none, which makes it easier for engines to get facts like accreditations wrong (see the EQUIS error).',
    targetMetric: 'sentiment',
    impact: 'medium',
    effort: 'M',
    owner: 'Web team',
    status: 'todo',
    dueDate: '2026-11-28',
    engines: ['chatgpt', 'gemini', 'ai_overviews'],
    evidence: 'verified',
  },
  {
    id: 'act_04',
    title: 'Add MSH to the homepage FAQ and create an MSH "about" page in English and French',
    why: 'The homepage FAQ explains SMU, MSB, MedTech and LCI but not MSH. MSH appears in 0 of 216 health-education runs.',
    targetMetric: 'visibility',
    impact: 'medium',
    effort: 'S',
    owner: 'Content team',
    status: 'todo',
    dueDate: '2026-11-28',
    engines: ['chatgpt', 'perplexity', 'gemini'],
    evidence: 'verified',
  },
  {
    id: 'act_05',
    title: 'Set the page language on smu.tn (<html lang="en">)',
    why: 'Pages have no lang attribute, so crawlers have to guess the language. A one-line template fix.',
    targetMetric: 'visibility',
    impact: 'low',
    effort: 'S',
    owner: 'Web team',
    status: 'todo',
    dueDate: '2026-11-21',
    engines: ['ai_overviews', 'copilot'],
    evidence: 'verified',
  },
  {
    id: 'act_06',
    title: 'Get MSB masters listed on the study portals Perplexity cites most',
    why: 'Perplexity cites program directories in 38% of business-school answers. Paris-Dauphine Tunis is listed there; MSB masters are not.',
    targetMetric: 'recommendation_rate',
    impact: 'high',
    effort: 'M',
    owner: 'Admissions',
    status: 'done',
    dueDate: '2026-11-07',
    engines: ['perplexity'],
    evidence: 'demo',
  },
];

// ---------- Site findings (VERIFIED on smu.tn) ----------

export const siteFindings = [
  { id: 'sf_01', status: 'fail', title: 'robots.txt is served as HTML', detail: 'Content-Type is text/html and the rules are wrapped in a <pre> tag.', url: 'https://www.smu.tn/robots.txt', source: 'verified', checkedAt: '2026-11-19' },
  { id: 'sf_02', status: 'fail', title: 'llms.txt is a soft 404', detail: 'Returns status 200 with a "Page not found" HTML page.', url: 'https://www.smu.tn/llms.txt', source: 'verified', checkedAt: '2026-11-19' },
  { id: 'sf_03', status: 'warn', title: 'Structured data on the homepage only', detail: 'One FAQPage block. No Organization or CollegeOrUniversity schema; school pages have none.', url: 'https://www.smu.tn/msb', source: 'verified', checkedAt: '2026-11-19' },
  { id: 'sf_04', status: 'warn', title: 'No page language declared', detail: 'The <html> tag has no lang attribute.', url: 'https://www.smu.tn', source: 'verified', checkedAt: '2026-11-19' },
  { id: 'sf_05', status: 'pass', title: 'Sitemap is reachable', detail: 'sitemap.xml returns 200 and is referenced in robots.txt.', url: 'https://www.smu.tn/sitemap.xml', source: 'verified', checkedAt: '2026-11-19' },
];
