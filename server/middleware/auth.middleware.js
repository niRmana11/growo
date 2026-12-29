import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verify JWT token unconditionally (avoids any user-controlled branch before jwt.verify)
export const verifyToken = (req, res, next) => {
  try {
    const rawToken = req.cookies?.authToken;
    const token = typeof rawToken === 'string' ? rawToken : '';
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.userId;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    });
  }
};

// Verify Pro user (Hard gate for Pro-only endpoints)
// Checks the database for current plan rather than relying on stale token claims
export const verifyProUser = async (req, res, next) => {
  try {
    const rawToken = req.cookies?.authToken;
    const token = typeof rawToken === 'string' ? rawToken : '';
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.userId;

    // Load user from database to get current plan (not from token)
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.plan !== 'pro') {
      return res.status(403).json({
        success: false,
        message: 'This feature requires a Pro plan',
      });
    }

    req.userPlan = user.plan;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    });
  }
};
