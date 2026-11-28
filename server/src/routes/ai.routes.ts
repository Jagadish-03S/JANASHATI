import { Router } from 'express';
import { chatWithAssistant, getConversationHistory } from '../controllers/ai.controller';
import { optionalAuthenticate, authenticate } from '../middleware/auth';

const router = Router();

router.post('/chat', optionalAuthenticate, chatWithAssistant);
router.get('/conversations', authenticate, getConversationHistory);

export default router;
