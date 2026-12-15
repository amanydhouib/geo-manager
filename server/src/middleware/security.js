import { HttpError } from './errors.js';
import { allowedOrigins } from '../config.js';

// Response headers that close common holes: no MIME sniffing, no framing (clickjacking),
// no referrer leaks, and API answers are never cached by the browser or a proxy.
export function securityHeaders(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Cache-Control': 'no-store',
  });
  next();
}


// CSRF guard for anything that changes data: a browser always sends Origin on such requests,
// and it must be our own app or website (config.js). (SameSite=Lax cookies are the second layer.)
export function sameOriginWrites(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin && !allowedOrigins.includes(origin)) {
    return next(new HttpError(403, 'bad_origin', 'This request did not come from the GEO Manager app.'));
  }
  const hasBody = Number(req.headers['content-length'] || 0) > 0 || Boolean(req.headers['transfer-encoding']);
  if (hasBody && !req.is('application/json')) {
    return next(new HttpError(415, 'json_only', 'Send JSON.'));
  }
  next();
}
