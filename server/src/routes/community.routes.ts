import { Router } from 'express';
import {
  createAssistanceRequest,
  getAssistanceRequests,
  getAssistanceRequestById,
  volunteerAcceptRequest,
  completeAssistanceRequest,
  getNGOs,
} from '../controllers/community.controller';
import { authenticate, optionalAuthenticate } from '../middleware/auth';

const router = Router();

router.get('/requests', optionalAuthenticate, getAssistanceRequests);
router.get('/requests/:id', optionalAuthenticate, getAssistanceRequestById);
router.post('/requests', authenticate, createAssistanceRequest);
router.post('/requests/:id/accept', authenticate, volunteerAcceptRequest);
router.post('/requests/:id/complete', authenticate, completeAssistanceRequest);
router.get('/ngos', getNGOs);

export default router;
