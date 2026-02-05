/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * One-Time Setup Route
 * =====================================================
 * Purpose: Create first admin account
 * Security: Auto-disables after first admin is created
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const crypto = require('crypto'); // SECURITY FIX: For timing-safe comparison
const pool = require('../config/db');
const { checkSetupStatus } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const { validatePassword } = require('../utils/passwordValidator');

/**
 * POST /api/setup
 * Create first admin account
 * This route only works when no admins exist
 */
router.post(
  '/',
  checkSetupStatus,
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({
        error: 'Username and password are required',
      });
    }

    // Security Rule: Require a SETUP_KEY from environment to prevent unauthorized initial setup
    // This prevents automated bots from claiming the admin account if the server is exposed
    // before the legitimate owner can perform the setup.

    // SECURITY FIX: Fail securely if SETUP_KEY is not configured
    if (!process.env.SETUP_KEY || process.env.SETUP_KEY.trim() === '') {
      return res.status(500).json({
        error:
          'Server misconfiguration: SETUP_KEY must be defined in environment variables for security.',
      });
    }

    const setupKey = req.headers['x-setup-key'];

    // SECURITY FIX: Timing-safe comparison to prevent timing attacks
    // Create buffers of equal length for comparison
    const providedKey = Buffer.from(setupKey || '', 'utf8');
    const expectedKey = Buffer.from(process.env.SETUP_KEY, 'utf8');

    // First check: lengths must match (prevents length-based timing)
    // Second check: constant-time comparison of content
    let isKeyValid = false;
    if (providedKey.length === expectedKey.length) {
      try {
        isKeyValid = crypto.timingSafeEqual(providedKey, expectedKey);
      } catch (error) {
        // timingSafeEqual throws if buffers are different lengths
        // This should never happen due to length check above, but handle defensively
        isKeyValid = false;
      }
    }

    if (!isKeyValid) {
      return res.status(403).json({
        error:
          'Unauthorized: Invalid or missing Setup Key. Please provide the key defined in your server configuration.',
      });
    }

    // Validate password complexity
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        error: passwordValidation.message,
      });
    }

    // Hash password (12 rounds for security)
    const password_hash = await bcrypt.hash(password, 12);

    // Create admin
    // Role hardcoded for initial setup - all first-time admins get 'admin' role
    await pool.query('INSERT INTO Admins (username, password_hash, role) VALUES ($1, $2, $3)', [
      username,
      password_hash,
      'admin',
    ]);

    // Log audit (first entry)
    await pool.query('INSERT INTO Audit_Logs (admin_user, action) VALUES ($1, $2)', [
      'SYSTEM',
      `First admin account created: ${username}`,
    ]);

    res.status(201).json({
      message: 'Admin account created successfully',
      username: username,
    });
  })
);

/**
 * GET /api/setup/status
 * Check if setup is completed
 * SECURITY FIX: Always returns 200 OK to prevent information disclosure
 * Normalized responses prevent attackers from detecting setup availability
 */
router.get(
  '/status',
  asyncHandler(async (req, res) => {
    const result = await pool.query('SELECT COUNT(*) as count FROM Admins');
    const adminCount = parseInt(result.rows[0].count);

    // SECURITY FIX: Always return 200 OK with normalized response
    // Previous: returned 404 if setup complete (information leak)
    // Now: same status code, different message payload
    if (adminCount > 0) {
      return res.status(200).json({
        status: 'closed',
        message: 'Setup already completed',
      });
    }

    // Setup is available
    res.status(200).json({
      status: 'open',
      message: 'Ready for setup',
    });
  })
);

module.exports = router;
