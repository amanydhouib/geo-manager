import { randomBytes, createHash } from 'node:crypto';

// 256 random bits: the session token the browser keeps, and the domain-verification code.
export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString('base64url');
}

// Sessions are stored by hash, so reading the database does not give working cookies.
export function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}
