/**
 * Lightweight in-memory rate limiter middleware (no extra dependencies).
 * Protects auth routes from brute-force attempts and AI routes from quota/cost abuse.
 * Note: For multi-instance horizontal scaling in the future, swap the Map store for Redis.
 */
export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000, // 15 minutes
  max = 20,
  message = 'Too many requests, please try again later.',
  keyGenerator = (req) => req.ip || 'unknown',
} = {}) => {
  const store = new Map();

  // Periodically remove expired records to keep memory bounded.
  // .unref() ensures this timer never keeps the Node.js process alive on shutdown.
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(key);
      }
    }
  }, windowMs);
  cleanupTimer.unref();

  return (req, res, next) => {
    const key = keyGenerator(req);
    const now = Date.now();
    let entry = store.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      store.set(key, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', Math.ceil(entry.resetAt / 1000));

    if (entry.count > max) {
      res.setHeader('Retry-After', retryAfterSeconds);
      return res.status(429).json({
        success: false,
        message,
      });
    }

    return next();
  };
};

// Pre-configured limiters for sensitive route groups
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // 15 login/register attempts per IP per 15 min
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
  keyGenerator: (req) => req.ip || 'unknown',
});

export const aiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 AI requests per user per 15 min
  message: 'AI rate limit reached. Please wait a few minutes before sending more requests.',
  keyGenerator: (req) => (req.userId ? `user:${req.userId}` : `ip:${req.ip || 'unknown'}`),
});
