import express from 'express';
import {
  processChat,
  startSession,
  endSession
} from '../controllers/chatController.js';

const router = express.Router();
router.post('/', processChat);
router.post('/start', startSession);
router.delete('/:sessionId', endSession);

export default router;
