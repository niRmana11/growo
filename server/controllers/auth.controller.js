import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import validator from 'validator';
import User from '../models/User.js';
import { sendWelcomeEmail, sendPasswordResetEmail } from '../services/email.service.js';

const DEFAULT_JWT_EXPIRES_IN = '7d';
const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes
const RESET_TOKEN_HEX_REGEX = /^[a-f0-9]{64}$/i;

const hashResetToken = (rawToken) =>
  crypto.createHash('sha256').update(rawToken).digest('hex');

// Convert duration strings like '7d', '24h', '30m', '60s' into milliseconds
// so HttpOnly cookie maxAge always stays in sync with JWT_EXPIRES_IN
const parseDurationToMs = (duration) => {
  const fallbackMs = 7 * 24 * 60 * 60 * 1000; // 7 days
  if (!duration || typeof duration !== 'string') return fallbackMs;

  const match = duration.trim().match(/^(\d+)([smhd])$/i);
  if (!match) return fallbackMs;

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
};

// Generate JWT token
// Keep tokens minimal - only contain userId for authentication
// Authorization decisions are made by checking the database
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN,
  });
};

// Set secure HttpOnly cookie with JWT
const setAuthCookie = (res, token) => {
  const maxAge = parseDurationToMs(process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN);

  res.cookie('authToken', token, {
    httpOnly: true, // Prevents JavaScript access (XSS protection)
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // Required for cross-origin in prod
    maxAge,
    path: '/',
  });
};

// Register new user
export const register = async (req, res) => {
  try {
    let { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and name are required',
      });
    }

    // Normalize email to prevent case-sensitivity issues
    email = email.trim().toLowerCase();
    name = name.trim();

    // Check if user already exists (using normalized email)
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Create new user (password will be hashed by User model)
    const user = new User({
      email,
      password,
      name,
      plan: 'free',
      aiSummariesUsed: 0,
      aiMessagesUsed: 0,
    });

    await user.save();

    const token = generateToken(user._id);
    setAuthCookie(res, token);

    // Fire-and-forget welcome email so email provider outages never block user registration
    sendWelcomeEmail({ email: user.email, name: user.name }).catch((emailErr) => {
      console.error('Welcome email failed:', emailErr?.message || 'Unknown error');
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.getPublicData(),
      },
    });
  } catch (error) {
    console.error('Register error:', error);

    // Handle MongoDB duplicate key error (E11000)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `A user with this ${field} already exists`,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || 'Error during registration',
    });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Normalize email (lowercase and trim)
    email = email.trim().toLowerCase();

    // Find user by email (include password for comparison)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Compare passwords
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user._id);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.getPublicData(),
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error during login',
    });
  }
};

// Get current user profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: user.getPublicData(),
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error fetching profile',
    });
  }
};

// Logout (clear auth cookie)
export const logout = async (req, res) => {
  try {
    res.clearCookie('authToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    });

    return res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error during logout',
    });
  }
};

// Request password reset link (anti-enumeration: always returns generic 200 for valid email format)
export const forgotPassword = async (req, res) => {
  try {
    const rawEmail = req.body?.email;
    if (typeof rawEmail !== 'string' || !validator.isEmail(rawEmail.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
    }

    const email = rawEmail.trim().toLowerCase();
    const user = await User.findOne({ email: { $eq: email } });

    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      user.passwordResetToken = hashResetToken(resetToken);
      user.passwordResetExpires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
      await user.save();

      const result = await sendPasswordResetEmail({
        email: user.email,
        name: user.name,
        resetToken,
      });

      // In local development without RESEND_API_KEY, print a developer hint without crashing
      if (!result.sent && process.env.NODE_ENV === 'development') {
        console.warn('Password reset email not sent (configure RESEND_API_KEY in server/.env).');
      }
    }

    return res.status(200).json({
      success: true,
      message:
        'If an account with that email exists, we sent a password reset link. Check your inbox and spam folder.',
    });
  } catch (error) {
    console.error('Forgot password error:', error?.message || 'Unknown error');
    return res.status(500).json({
      success: false,
      message: 'Unable to process password reset request right now',
    });
  }
};

// Complete password reset using single-use hashed token
export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body || {};

    if (typeof token !== 'string' || !RESET_TOKEN_HEX_REGEX.test(token.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset link',
      });
    }

    if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 6 and 128 characters',
      });
    }

    const hashedToken = hashResetToken(token.trim());
    const user = await User.findOne({
      passwordResetToken: { $eq: hashedToken },
      passwordResetExpires: { $gt: new Date() },
    }).select('+passwordResetToken +passwordResetExpires');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This password reset link is invalid or has expired. Please request a new one.',
      });
    }

    // Setting password triggers User model's pre-save bcrypt hashing hook
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    // Clear any existing auth cookie so the user signs in cleanly with their new password
    res.clearCookie('authToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    });

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. You can now log in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error?.message || 'Unknown error');
    return res.status(500).json({
      success: false,
      message: 'Unable to reset password right now',
    });
  }
};
