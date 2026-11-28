import { Router } from 'express';
import {
  getAdminMetrics,
  getUsers,
  updateUserStatus,
  verifyNGO,
  getAuditLogs,
} from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// All admin routes strictly require ADMIN role
router.use(authenticate, requireRole(['ADMIN']));

router.get('/metrics', getAdminMetrics);
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);
router.patch('/ngos/:orgId/verify', verifyNGO);
router.get('/audit-logs', getAuditLogs);

export default router;
