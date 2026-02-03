/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Upload-Specific Rate Limiting
 * =====================================================
 * Prevents DoS attacks via excessive file uploads
 * More restrictive than general API rate limiting
 * =====================================================
 */

const rateLimit = require('express-rate-limit');

/**
 * Upload rate limiter - 10 uploads per 15 minutes
 * Applied specifically to file upload endpoints
 */
const uploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 uploads per window
    message: {
        error: 'Too many uploads. Please wait 15 minutes before uploading again.'
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable `X-RateLimit-*` headers
    // Use IP from X-Forwarded-For if behind proxy
    skip: (_req) => {
        // Skip rate limiting in development if needed
        return process.env.NODE_ENV === 'development' && process.env.DISABLE_UPLOAD_RATELIMIT === 'true';
    }
});

module.exports = {
    uploadLimiter
};
