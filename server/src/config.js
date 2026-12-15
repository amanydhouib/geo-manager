// ============================================================================
// CONFIG: the addresses the server needs to know, read once from server/.env.
// ============================================================================
// Secrets (API keys, the database URL, SMTP password) stay in .env and are read where
// they are used; this file only works out the public addresses.
//
// Everything runs on this computer:
//   website http://localhost:5174 · office (the app) http://localhost:5173 · API http://localhost:4000

const strip = (url) => url.replace(/\/$/, '');

// Where the office (the app) lives: linked from the website and from the briefing email.
export const appUrl = strip(process.env.APP_URL || 'http://localhost:5173');

// Pages allowed to send changes (POST, PATCH, DELETE) to the API: the office and the website.
// The CSRF guard in middleware/security.js refuses any other Origin.
export const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174')
  .split(',')
  .map((o) => strip(o.trim()))
  .filter(Boolean);
