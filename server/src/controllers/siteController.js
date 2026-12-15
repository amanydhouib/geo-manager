// The public website's content (site/). No sign-in needed: it is the marketing copy.
// The words live in content/siteContent.js; the links to the office come from config.js,
// so they always point at the office this server belongs to.
import { appUrl } from '../config.js';
import * as content from '../content/siteContent.js';

// Adds the links to the office, so they always match this server's config.
const withLinks = (site) => ({ ...site, appUrl, signUpUrl: `${appUrl}/?mode=signup` });

// GET /api/site -> name, contacts, navigation, newsletter copy, links to the office
export function getSite(req, res) {
  res.json(withLinks(content.site));
}

// GET /api/site/home -> everything on the home page (the desk, the book, the folders...)
export function getHome(req, res) {
  const { hero, desk, folders, managerCards, engines, chatDemo, story, howItWorks, office, closing, cast } = content;
  res.json({ hero, desk, folders, managerCards, engines, chatDemo, story, howItWorks, office, closing, cast });
}

// GET /api/site/about -> The GEO Gazette and its puzzles
export function getAbout(req, res) {
  res.json({ gazette: content.gazette, cast: content.cast });
}
