import { Router } from 'express';
import {
  getServices,
  getServiceCategories,
  getServiceById,
  toggleFavoriteService,
  createService,
  updateService,
  deleteService,
} from '../controllers/services.controller';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/categories', getServiceCategories);
router.get('/', optionalAuthenticate, getServices);
router.get('/:id', optionalAuthenticate, getServiceById);
router.post('/:id/favorite', authenticate, toggleFavoriteService);

// Admin-only endpoints
router.post('/', authenticate, requireRole(['ADMIN']), createService);
router.put('/:id', authenticate, requireRole(['ADMIN']), updateService);
router.delete('/:id', authenticate, requireRole(['ADMIN']), deleteService);

export default router;
