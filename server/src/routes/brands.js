import { Router } from 'express';
import { requireUser, requireMember, allowUnverified } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';
import * as brands from '../controllers/brandsController.js';
import * as office from '../controllers/officeController.js';
import { createRun, listRuns } from '../controllers/runsController.js';

// URLs only. Everything under /:brandId passes requireMember first: not a member = 404.
const router = Router();
const member = requireMember();
const owner = requireMember({ owner: true });

router.post('/', requireUser, rateLimit({ max: 20, windowMs: 60 * 60_000, message: 'Too many new businesses.' }), brands.createBrand);

router.get('/:brandId', allowUnverified, member, brands.getBrand);
router.post('/:brandId/verify', allowUnverified, owner, rateLimit({ max: 10, windowMs: 60_000 }), brands.verifyBrand);

router.get('/:brandId/members', member, brands.listMembers);
router.post('/:brandId/members', owner, brands.addMember);
router.delete('/:brandId/members/:userId', owner, brands.removeMember);
router.delete('/:brandId/invites/:inviteId', owner, brands.cancelInvite);

router.get('/:brandId/briefing', member, office.getBriefing);
router.get('/:brandId/visibility', member, office.getVisibility);
router.get('/:brandId/competitors', member, office.getCompetitors);
router.post('/:brandId/competitors', member, office.addCompetitor);
router.delete('/:brandId/competitors/:id', member, office.removeCompetitor);
router.get('/:brandId/prompts', member, office.getPrompts);
router.post('/:brandId/prompts', member, office.addPrompt);
router.delete('/:brandId/prompts/:id', member, office.removePrompt);
router.get('/:brandId/actions', member, office.getActions);
router.patch('/:brandId/actions/:actionId', member, office.updateAction);

router.get('/:brandId/runs', member, listRuns);
router.post('/:brandId/runs', member, rateLimit({ max: 8, windowMs: 60_000, message: 'Too many calls.' }), createRun);

export default router;
