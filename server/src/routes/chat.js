import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { tokenRefreshMiddleware } from '../middleware/tokenRefresh.js';
import { getMessages, sendMessage, syncMessages } from '../controllers/chatController.js';

const router = express.Router();

router.get('/', authMiddleware, tokenRefreshMiddleware, getMessages);
router.post('/', authMiddleware, tokenRefreshMiddleware, sendMessage);
router.get('/sync', authMiddleware, tokenRefreshMiddleware, syncMessages);

export default router;
