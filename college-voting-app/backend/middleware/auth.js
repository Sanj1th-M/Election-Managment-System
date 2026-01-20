/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Authentication Middleware
 * =====================================================
 */

/**
 * Verify Admin Authentication
 * Used to protect all admin routes
 * Includes null-safety checks to prevent crashes
 */
const verifyAdmin = (req, res, next) => {
    // Null-safety: Check session exists before accessing properties
    if (!req.session || !req.session.user) {
        return res.status(401).json({
            error: 'Unauthorized access'
        });
    }

    // Role-based access control
    if (req.session.user.role !== 'admin') {
        return res.status(403).json({
            error: 'Access denied: Admin privileges required'
        });
    }

    // Attach admin info to request for downstream use
    req.adminUser = req.session.user.username;
    req.user = {
        id: req.session.user.id,
        username: req.session.user.username,
        role: req.session.user.role
    };
    next();
};

/**
 * Verify Voter Authentication
 * Used to protect voter routes (ballot, voting)
 * Includes null-safety checks to prevent crashes
 */
const verifyVoter = (req, res, next) => {
    // Null-safety: Check session exists before accessing properties
    if (!req.session || !req.session.voter) {
        return res.status(401).json({
            error: 'Unauthorized access'
        });
    }

    // Attach voter info to request for downstream use
    req.voterRegNumber = req.session.voter.registration_number;
    next();
};

/**
 * Check if setup is completed
 * Allows access to /setup only if no admins exist
 */
const checkSetupStatus = async (req, res, next) => {
    try {
        const pool = require('../config/db');
        const result = await pool.query('SELECT COUNT(*) as count FROM Admins');
        const adminCount = parseInt(result.rows[0].count);

        if (adminCount > 0) {
            return res.status(403).json({
                error: 'Setup already completed'
            });
        }

        next();
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Update Admin Last Active Timestamp
 * Runs on every protected admin route to track online status
 */
const updateLastActive = async (req, res, next) => {
    if (req.session && req.session.user && req.session.user.id && req.session.user.role === 'admin') {
        try {
            const pool = require('../config/db');

            // Get client IP from req.ip (works correctly with trust proxy enabled)
            const ip = req.ip;

            await pool.query(
                'UPDATE Admins SET last_active_at = CURRENT_TIMESTAMP, last_ip = $1 WHERE id = $2',
                [ip, req.session.user.id]
            );
        } catch (error) {
            // Graceful error handling - don't crash the request if tracking fails
            console.error('Failed to update admin activity data:', error.message);
        }
    }
    next();
};

module.exports = {
    verifyAdmin,
    verifyVoter,
    checkSetupStatus,
    updateLastActive
};
