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

    const setupKey = req.headers['x-setup-key'] || req.body.setupKey;
    if (setupKey !== process.env.SETUP_KEY) {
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
 * Security: Does not reveal admin count to prevent information disclosure
 */
router.get(
  '/status',
  asyncHandler(async (req, res) => {
    const result = await pool.query('SELECT COUNT(*) as count FROM Admins');
    const adminCount = parseInt(result.rows[0].count);

    // If admins exist, return 404 to prevent information disclosure
    if (adminCount > 0) {
      return res.status(404).json({
        error: 'Not found',
      });
    }

    // Only reveal setup status if no admins exist (setup incomplete)
    res.json({
      setupCompleted: false,
    });
  })
);

module.exports = router;
