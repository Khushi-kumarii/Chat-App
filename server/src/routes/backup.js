import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { tokenRefreshMiddleware } from '../middleware/tokenRefresh.js';
import { exportBackup, importBackup } from '../controllers/backupController.js';

const router = express.Router();
router.get('/export', authMiddleware, tokenRefreshMiddleware, exportBackup);
router.post('/import', authMiddleware, tokenRefreshMiddleware, importBackup);

export default router;
