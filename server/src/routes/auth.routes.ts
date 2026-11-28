import { Router } from 'express';
import {
  registerCitizen,
  registerVolunteer,
  registerNGO,
  login,
  refreshTokenHandler,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register/citizen', registerCitizen);
router.post('/register/volunteer', registerVolunteer);
router.post('/register/ngo', registerNGO);
router.post('/login', login);
router.post('/refresh-token', refreshTokenHandler);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);

export default router;
