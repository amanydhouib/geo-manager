import { Router } from 'express';
import { signUp, signIn, signOut, getSession, startGuest, claimGuest } from '../controllers/authController.js';
import { requireUser } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

// URLs only. Sign-in is limited per IP and per email to slow down password guessing.
const router = Router();
// Sign-in attempts are counted per IP and per email together.
const emailKey = (req) => `${req.ip}|${String(req.body?.email || '').toLowerCase()}`;

router.post('/auth/signup', rateLimit({ max: 10, windowMs: 60 * 60_000, message: 'Too many sign-ups from here.' }), signUp);
router.post('/auth/login', rateLimit({ max: 8, windowMs: 15 * 60_000, key: emailKey, message: 'Too many sign-in attempts.' }), signIn);
router.post('/auth/logout', signOut);
// Demo: "Skip for now" makes a guest account; a guest can later keep it with an email and password.
router.post('/auth/guest', rateLimit({ max: 10, windowMs: 60 * 60_000, message: 'Too many guest visits from here.' }), startGuest);
router.post('/auth/claim', requireUser, rateLimit({ max: 10, windowMs: 60 * 60_000, message: 'Too many tries.' }), claimGuest);
// Signed out is a normal state, not an error: { user: null } with 200.
router.get('/session', getSession);

export default router;
