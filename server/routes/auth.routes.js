import express from 'express';
import { register, login, getProfile, logout } from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authRateLimiter } from '../middleware/rateLimit.middleware.js';

const router = express.Router();

// Public routes (rate-limited to protect against brute-force attacks)
router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/logout', logout);

// Protected routes
router.get('/profile', verifyToken, getProfile);

export default router;
