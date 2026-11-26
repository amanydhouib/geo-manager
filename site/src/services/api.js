// Data access for the public site. Reads data.js today; the same functions can call Express later.
import { site, hero, desk, folders, managerCards, engines, chatDemo, story, howItWorks, office, closing, cast, gazette } from '../data/data';

const MOCK_DELAY_MS = 120;

function mock(value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(value)), MOCK_DELAY_MS);
  });
}

// GET /api/site
export function getSite() {
  return mock(site);
}

// GET /api/site/home
export function getHome() {
  return mock({ hero, desk, folders, managerCards, engines, chatDemo, story, howItWorks, office, closing, cast });
}

// GET /api/site/about
export function getAbout() {
  return mock({ gazette, cast });
}
