import express from 'express';
import {
  register,
  login,
  getProfile,
  logout,
  forgotPassword,
  resetPassword,
} from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { authRateLimiter, apiRateLimiter } from '../middleware/rateLimit.middleware.js';
import { generateCsrfToken } from '../middleware/csrf.middleware.js';

const router = express.Router();

// CSRF token bootstrap endpoint for SPA clients
router.get('/csrf-token', apiRateLimiter, (req, res) => {
  const csrfToken = generateCsrfToken(req, res);
  return res.status(200).json({
    success: true,
    csrfToken,
  });
});

// Public routes (rate-limited to protect against brute-force attacks)
router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/reset-password', authRateLimiter, resetPassword);
router.post('/logout', apiRateLimiter, logout);

// Protected routes (rate limiter mounted before verifyToken)
router.get('/profile', apiRateLimiter, verifyToken, getProfile);

export default router;
