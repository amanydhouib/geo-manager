// The pegboard: which websites the engines name or link in their answers, and where the
// business is missing. Two ways to know a source:
//   - the engine tells us: Gemini with Google Search returns the pages it used (Run.citations);
//   - we read them from the answer: links, bare domains ("g2.com") and well-known platforms
//     named in the text ("on Reddit"), for engines that don't show their sources.
import { db } from '../db.js';

const DAY = 86_400_000;
const WINDOW_DAYS = 30;

const URL_RE = /https?:\/\/(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})/gi;
const DOMAIN_RE = /\b(?:www\.)?((?:[a-z0-9-]+\.)+(?:com|org|net|edu|gov|io|ai|co|tn|fr|uk|de|eu|info|ma|dz|ca|us))\b/gi;
// Platforms engines often rely on, when named without a link. Word boundaries, case-insensitive
// except short names that are ordinary words in lower case.
const PLATFORMS = [
  [/\bReddit\b/i, 'reddit.com'],
  [/\bWikipedia\b/i, 'wikipedia.org'],
  [/\bG2\b/, 'g2.com'],
  [/\bCapterra\b/i, 'capterra.com'],
  [/\bTrustpilot\b/i, 'trustpilot.com'],
  [/\bLinkedIn\b/i, 'linkedin.com'],
  [/\bYouTube\b/i, 'youtube.com'],
  [/\bQuora\b/i, 'quora.com'],
  [/\bGlassdoor\b/i, 'glassdoor.com'],
  [/\bTripadvisor\b/i, 'tripadvisor.com'],
  [/\bGoogle (?:Maps|reviews|Business Profile)\b/i, 'google.com/maps'],
  [/\bFacebook\b/i, 'facebook.com'],
  [/\bInstagram\b/i, 'instagram.com'],
  [/\bForbes\b/, 'forbes.com'],
  [/\bQS (?:World|rankings?)\b/i, 'topuniversities.com'],
  [/\bTimes Higher Education\b/i, 'timeshighereducation.com'],
];

// "WWW.Example.com." -> "example.com"
const clean = (d) => d.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');

// Every source one answer relies on, as a set of domains.
export function sourcesIn(answer) {
  const found = new Set();
  const text = String(answer || '');
  for (const m of text.matchAll(URL_RE)) found.add(clean(m[1]));
  for (const m of text.matchAll(DOMAIN_RE)) found.add(clean(m[1]));
  for (const [re, domain] of PLATFORMS) if (re.test(text)) found.add(domain);
  return found;
}

// n out of d as a whole percentage (null when d is 0).
const pct = (n, d) => (d ? Math.round((n / d) * 100) : null);

// The pegboard: which sites the answers cite most, and on how many of them the business is missing.
export async function sourcesData(brand) {
  const since = new Date(Date.now() - WINDOW_DAYS * DAY);
  const runs = await db().run.findMany({
    where: { brandId: brand.id, createdAt: { gte: since } },
    select: { answer: true, mentioned: true, citations: true },
    take: 3000,
  });
  const own = clean(brand.domain || '');
  const table = new Map();
  let withSources = 0;
  let ownCited = 0;
  for (const run of runs) {
    const found = sourcesIn(run.answer);
    // A citation's title is the site's domain ("smu.tn"); its uri is a Google redirect, so the title is what we count.
    for (const c of Array.isArray(run.citations) ? run.citations : []) {
      const domain = clean(String(c?.title || ''));
      if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) found.add(domain);
    }
    if (found.size) withSources += 1;
    if ([...found].some((d) => d === own || d.endsWith(`.${own}`))) ownCited += 1;
    for (const domain of found) {
      const row = table.get(domain) || { domain, runs: 0, withBrand: 0 };
      row.runs += 1;
      if (run.mentioned) row.withBrand += 1;
      table.set(domain, row);
    }
  }
  const sources = [...table.values()]
    .map((r) => ({
      ...r,
      withoutBrand: r.runs - r.withBrand,
      share: pct(r.runs, runs.length),
      isOwnSite: r.domain === own || r.domain.endsWith(`.${own}`),
    }))
    .sort((a, b) => b.runs - a.runs || a.domain.localeCompare(b.domain))
    .slice(0, 30);
  return {
    brandId: brand.id,
    windowDays: WINDOW_DAYS,
    runs: runs.length,
    runsWithSources: withSources,
    ownSite: { domain: own, runs: ownCited, share: pct(ownCited, runs.length) },
    sources,
    // Sites engines use in answers that leave the business out: where to get listed first.
    gaps: sources.filter((s) => !s.isOwnSite && s.withoutBrand > 0).sort((a, b) => b.withoutBrand - a.withoutBrand).slice(0, 5),
  };
}
