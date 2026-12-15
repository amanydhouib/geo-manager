// Password hashing with scrypt (built into Node): slow and memory-hard on purpose, so a leaked
// database can't be brute-forced cheaply. Stored as scrypt$N$r$p$salt$hash (base64url).
import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';

const N = 2 ** 15;
const R = 8;
const P = 1;
const KEY_LEN = 64;
const MAXMEM = 128 * N * R * 2;

// Runs scrypt: turns a password + salt into a 64-byte key. The same inputs always give the same key.
function derive(password, salt, n, r, p) {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFKC'), salt, KEY_LEN, { N: n, r, p, maxmem: MAXMEM }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

// For sign-up: a new random salt, then scrypt. The result is the only thing stored in User.passwordHash.
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, N, R, P);
  return ['scrypt', N, R, P, salt.toString('base64url'), key.toString('base64url')].join('$');
}

// For sign-in: redo scrypt with the stored salt and settings, then compare in constant time
// (timingSafeEqual), so the comparison speed gives nothing away.
export async function verifyPassword(password, stored) {
  const [algo, n, r, p, salt, hash] = String(stored).split('$');
  if (algo !== 'scrypt' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64url');
  const key = await derive(password, Buffer.from(salt, 'base64url'), Number(n), Number(r), Number(p));
  return key.length === expected.length && timingSafeEqual(key, expected);
}

// Used when the email is unknown, so "no such user" takes as long as "wrong password".
let dummy = null;
export async function burnPasswordCheck(password) {
  if (!dummy) dummy = await hashPassword('not-a-real-password');
  await verifyPassword(password, dummy);
}
