// Request-body checks. Every field is checked for type and length; anything else is ignored.
import { HttpError } from '../middleware/errors.js';

// A required (or optional) text field, trimmed, with a min and max length.
export function text(value, field, { min = 1, max = 200, optional = false } = {}) {
  const v = typeof value === 'string' ? value.trim() : '';
  if (!v && optional) return '';
  if (v.length < min || v.length > max) {
    throw new HttpError(400, 'invalid_' + field, `${field[0].toUpperCase()}${field.slice(1)} must be ${min} to ${max} characters.`);
  }
  return v;
}

// Guest (demo) accounts get an address on this reserved domain, so nobody can sign up with one.
export const GUEST_DOMAIN = 'guest.invalid';
// true for the made-up addresses of guest (demo) accounts.
export const isGuestEmail = (value) => String(value || '').endsWith(`@${GUEST_DOMAIN}`);

// A valid email address, lower-cased. Guest addresses are refused.
export function email(value) {
  const v = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (v.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || isGuestEmail(v)) {
    throw new HttpError(400, 'invalid_email', 'Enter a valid email address.');
  }
  return v;
}

// 10 to 128 characters, and not the same as the email address.
export function password(value, emailAddress) {
  const v = typeof value === 'string' ? value : '';
  if (v.length < 10 || v.length > 128) {
    throw new HttpError(400, 'weak_password', 'Use a password of 10 to 128 characters.');
  }
  if (emailAddress && v.toLowerCase() === emailAddress) {
    throw new HttpError(400, 'weak_password', 'Your password can’t be your email address.');
  }
  return v;
}

// "https://www.SMU.tn/about" -> "smu.tn"
export function domain(value) {
  let v = typeof value === 'string' ? value.trim().toLowerCase() : '';
  v = v.replace(/^[a-z]+:\/\//, '').split(/[/?#]/)[0].replace(/:\d+$/, '').replace(/^www\./, '');
  if (v.length > 253 || !/^(?!-)([a-z0-9-]{1,63}(?<!-)\.)+[a-z]{2,63}$/.test(v)) {
    throw new HttpError(400, 'invalid_domain', 'Enter your website, for example smu.tn.');
  }
  return v;
}

// A list of short texts (aliases, competitors...), trimmed, without duplicates, at most `max` items.
export function list(value, field, { max = 10, itemMax = 120 } = {}) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new HttpError(400, 'invalid_' + field, `${field} must be a list.`);
  const items = value.map((v) => (typeof v === 'string' ? v.trim() : '')).filter(Boolean);
  if (items.length > max) throw new HttpError(400, 'invalid_' + field, `Add at most ${max} ${field}.`);
  if (items.some((v) => v.length > itemMax)) throw new HttpError(400, 'invalid_' + field, `Each item must be under ${itemMax} characters.`);
  return [...new Set(items)];
}

// A value that must be one of a fixed set (e.g. a task status: todo, in_progress, done).
export function oneOf(value, field, options) {
  if (!options.includes(value)) throw new HttpError(400, 'invalid_' + field, `${field} must be one of: ${options.join(', ')}.`);
  return value;
}

// An optional true/false field (e.g. "remember"): missing = the fallback, anything else but a boolean = 400.
export function flag(value, field, fallback = false) {
  if (value === undefined) return fallback;
  if (typeof value !== 'boolean') throw new HttpError(400, 'invalid_' + field, `${field} must be true or false.`);
  return value;
}
