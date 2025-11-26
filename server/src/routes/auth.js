import express from 'express';
import { register, login, logout, qrToken, mobileQrLogin } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/qr-token', authMiddleware, qrToken);
router.post('/mobile-qr-login', mobileQrLogin);
router.post('/logout', authMiddleware, logout);

export default router;
