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
router.post('/', checkSetupStatus, asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
        return res.status(400).json({
            error: 'Username and password are required'
        });
    }

    // Validate password complexity
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
        return res.status(400).json({
            error: passwordValidation.message
        });
    }

    // Hash password (12 rounds for security)
    const password_hash = await bcrypt.hash(password, 12);

    // Create admin
    await pool.query(
        'INSERT INTO Admins (username, password_hash, role) VALUES ($1, $2, $3)',
        [username, password_hash, 'admin']
    );

    // Log audit (first entry)
    await pool.query(
        'INSERT INTO Audit_Logs (admin_user, action) VALUES ($1, $2)',
        ['SYSTEM', `First admin account created: ${username}`]
    );

    res.status(201).json({
        message: 'Admin account created successfully',
        username: username
    });
}));

/**
 * GET /api/setup/status
 * Check if setup is completed
 * Security: Does not reveal admin count to prevent information disclosure
 */
router.get('/status', asyncHandler(async (req, res) => {
    const result = await pool.query('SELECT COUNT(*) as count FROM Admins');
    const adminCount = parseInt(result.rows[0].count);

    // If admins exist, return 404 to prevent information disclosure
    if (adminCount > 0) {
        return res.status(404).json({
            error: 'Not found'
        });
    }

    // Only reveal setup status if no admins exist (setup incomplete)
    res.json({
        setupCompleted: false
    });
}));

module.exports = router;
