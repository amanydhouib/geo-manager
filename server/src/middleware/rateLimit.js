import { HttpError } from './errors.js';

// Small in-memory limiter: N calls per window per key (the IP by default). Used for the engine
// bill (phone booth) and to slow down password guessing (sign in, sign up).
export function rateLimit({ max, windowMs, key = (req) => req.ip, message = 'Too many attempts.' }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const k = key(req);
    const recent = (hits.get(k) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      const wait = Math.ceil((windowMs - (now - recent[0])) / 1000);
      return next(new HttpError(429, 'rate_limited', `${message} Try again in ${wait} s.`));
    }
    recent.push(now);
    hits.set(k, recent);
    if (hits.size > 10_000) hits.clear();
    next();
  };
}
