/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Auth Routes
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyAdmin, updateLastActive } = require('../middleware/auth');
const { apiLimiter, passwordResetLimiter } = require('../middleware/rateLimit');

// Apply updateLastActive to all authenticated admin routes
router.use(updateLastActive);

/**
 * PUT /api/auth/update-profile
 * Protected profile update endpoint
 * Security: Requires admin authentication
 * Rate Limit: Strict (passwordResetLimiter) to prevent brute force on password changes
 */
router.put('/update-profile', passwordResetLimiter, verifyAdmin, authController.updateProfile);

/**
 * GET /api/auth/status
 * Get status of all admins (online/offline)
 * Security: Protected by verifyAdmin
 */
router.get('/status', apiLimiter, verifyAdmin, authController.getAdminsStatus);

module.exports = router;
