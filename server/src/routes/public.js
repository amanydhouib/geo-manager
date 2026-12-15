import { Router } from 'express';
import { rateLimit } from '../middleware/rateLimit.js';
import { getSite, getHome, getAbout } from '../controllers/siteController.js';
import { subscribe } from '../controllers/newsletterController.js';

// ROUTES: what the public website (site/) calls. No sign-in needed.
const router = Router();

router.get('/site', getSite);
router.get('/site/home', getHome);
router.get('/site/about', getAbout);
// 5 sign-ups per hour per IP: the form sends a welcome email, so it must not become a spam cannon.
router.post('/newsletter', rateLimit({ max: 5, windowMs: 60 * 60_000, message: 'Too many sign-ups.' }), subscribe);

export default router;
