import { Router } from 'express';
import {
  createComplaint,
  getComplaints,
  getComplaintByTrackingId,
  addComplaintComment,
  updateComplaintStatus,
  getDepartments,
} from '../controllers/complaints.controller';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/departments', getDepartments);
router.get('/', optionalAuthenticate, getComplaints);
router.get('/:trackingId', optionalAuthenticate, getComplaintByTrackingId);
router.post('/', authenticate, createComplaint);
router.post('/:trackingId/comment', authenticate, addComplaintComment);
router.patch('/:trackingId/status', authenticate, requireRole(['ADMIN']), updateComplaintStatus);

export default router;
