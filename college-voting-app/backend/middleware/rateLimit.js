/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Rate Limiting Middleware (Brute Force Protection)
 * =====================================================
 */

const rateLimit = require('express-rate-limit');

/**
 * Login Rate Limiter
 * Prevents brute force attacks on login endpoints
 * Dev: 100 attempts per 15 minutes (rapid testing)
 * Prod: 5 attempts per 15 minutes (security hardening)
 */
const loginLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000, // 15 minutes
  max:
    process.env.NODE_ENV === 'production'
      ? parseInt(process.env.RATE_LIMIT_MAX || 5) // 5 for production
      : parseInt(process.env.RATE_LIMIT_MAX || 100), // 100 for development
  message: {
    error: 'Too many login attempts. Please try again after 15 minutes.',
  },
  handler: (req, res, next) => {
    // Bypass for tests to prevent false positives
    if (process.env.NODE_ENV === 'test') {
      return next();
    }
    res.status(429).json({
      error: 'Too many login attempts. Please try again after 15 minutes.',
    });
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  // Use registration number, username, or IP for tracking
  // req.ip now works correctly due to 'trust proxy' setting in server.js
  // SECURITY FIX: Combine IP and identifier to prevent bypass via username rotation
  keyGenerator: req => {
    const identifier = req.body.registration_number || req.body.username || 'anonymous';
    return `${req.ip}_${identifier}`;
  },
  // Skip successful logins from count
  skipSuccessfulRequests: false,
  // Skip failed attempts (count all attempts)
  skipFailedRequests: false,
  // SECURITY FIX: Only skip rate limiting for automated tests
  // Rate limiting now applies to localhost and LAN to prevent local brute-force
  skip: _req => {
    return process.env.NODE_ENV === 'test';
  },
});

/**
 * General API Rate Limiter
 * Prevents API abuse
 * Max 1000 requests per 15 minutes per IP address
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window (increased from 100)
  message: {
    error: 'Too many requests. Please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Explicitly use req.ip for tracking individual devices
  keyGenerator: req => req.ip,
  // SECURITY FIX: Only skip rate limiting for automated tests
  skip: _req => {
    return process.env.NODE_ENV === 'test';
  },
});

/**
 * Password Reset Rate Limiter
 * Strict limit for password reset attempts
 * 3 attempts per 15 minutes
 */
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // 3 attempts per window
  message: {
    error: 'Too many password reset attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => req.ip,
  // SECURITY FIX: Only skip rate limiting for automated tests
  skip: _req => {
    return process.env.NODE_ENV === 'test';
  },
});

/**
 * Vote Submission Rate Limiter
 * Prevents vote manipulation attempts
 * 5 attempts per 15 minutes
 */
const voteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 vote submission attempts
  message: {
    error: 'Too many vote submission attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => req.ip,
  // SECURITY FIX: Only skip rate limiting for automated tests
  skip: _req => {
    return process.env.NODE_ENV === 'test';
  },
});

module.exports = {
  loginLimiter,
  apiLimiter,
  passwordResetLimiter,
  voteLimiter,
};
