import { Router } from 'express';
import { createRun, listRuns } from '../controllers/runsController.js';
import { rateLimit } from '../middleware/rateLimit.js';

// URLs only. A "run" is one prompt asked to one engine at one time.
const router = Router({ mergeParams: true });

router.get('/', listRuns);
router.post('/', rateLimit({ max: 8, windowMs: 60_000 }), createRun);

export default router;
