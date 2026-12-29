import express from 'express';
import { createCheckoutSession } from '../controllers/lemonsqueezy.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { apiRateLimiter } from '../middleware/rateLimit.middleware.js';

const router = express.Router();

// Checkout session route (protected by rate limiting, CSRF, and JWT auth)
router.post('/create-checkout', apiRateLimiter, verifyToken, createCheckoutSession);

export default router;
