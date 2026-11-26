import { HttpError } from './errors.js';

// Small in-memory limiter so a demo can't run up the engine bill: N calls per window per IP.
export function rateLimit({ max, windowMs }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      const wait = Math.ceil((windowMs - (now - recent[0])) / 1000);
      return next(new HttpError(429, 'rate_limited', `Too many calls. Try again in ${wait} s.`));
    }
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
