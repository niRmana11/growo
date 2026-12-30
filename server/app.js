import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import habitRoutes from './routes/habit.routes.js';
import aiRoutes from './routes/ai.routes.js';
import lemonsqueezyRoutes from './routes/lemonsqueezy.routes.js';
import { handleWebhook } from './controllers/lemonsqueezy.controller.js';
import { doubleCsrfProtection, invalidCsrfTokenError } from './middleware/csrf.middleware.js';
import { webhookRateLimiter } from './middleware/rateLimit.middleware.js';

const app = express();

// Trust proxy is required when hosting on platforms like Render or Heroku
// so that Express knows it's behind a secure HTTPS proxy and can set secure cookies
app.set('trust proxy', 1);

// Security & CORS middleware
// Strip any trailing slash from CLIENT_URL because browser Origin headers never include one
const allowedOrigin = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

// Request logging
app.use(morgan('dev'));

// LEMON SQUEEZY WEBHOOK ROUTE (Mounted BEFORE cookieParser, express.json, and CSRF:
// server-to-server webhook verified via HMAC SHA-256 on raw body, never uses browser cookies)
app.post(
  '/api/lemonsqueezy/webhook',
  webhookRateLimiter,
  express.raw({ type: 'application/json' }),
  handleWebhook
);

// Browser cookie & body parsers (every route below this point is protected by CSRF)
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// Double-Submit Cookie CSRF protection for all browser state-changing routes
// (GET / HEAD / OPTIONS are ignored automatically)
app.use(doubleCsrfProtection);

// Health & API metadata routes
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '✓ GrowO API is running',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'GrowO API v1.0',
    version: '1.0.0',
    tagline: 'Grow every day. Go every day.',
    endpoints: {
      health: 'GET /api/health',
      csrf: 'GET /api/auth/csrf-token',
      auth: 'POST /api/auth/register, POST /api/auth/login',
      habits: 'GET/POST /api/habits',
      ai: 'GET /api/ai/summary, POST /api/ai/chat, GET /api/ai/insights',
      billing: 'POST /api/lemonsqueezy/create-checkout',
    },
  });
});

// Application routes
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/lemonsqueezy', lemonsqueezyRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err === invalidCsrfTokenError || err?.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({
      success: false,
      code: 'EBADCSRFTOKEN',
      message: 'Invalid or missing CSRF token',
    });
  }

  console.error('Error:', err.message);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

export default app;
