import { Router } from 'express';
import {
  getSchemes,
  getSchemeCategories,
  getSchemeById,
  toggleSaveScheme,
  checkSchemeEligibility,
  createScheme,
  updateScheme,
  deleteScheme,
} from '../controllers/schemes.controller';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/categories', getSchemeCategories);
router.get('/', optionalAuthenticate, getSchemes);
router.post('/check-eligibility', checkSchemeEligibility);
router.get('/:id', optionalAuthenticate, getSchemeById);
router.post('/:id/save', authenticate, toggleSaveScheme);

// Admin-only endpoints
router.post('/', authenticate, requireRole(['ADMIN']), createScheme);
router.put('/:id', authenticate, requireRole(['ADMIN']), updateScheme);
router.delete('/:id', authenticate, requireRole(['ADMIN']), deleteScheme);

export default router;
