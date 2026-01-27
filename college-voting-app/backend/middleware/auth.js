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
<<<<<<< HEAD
  // Null-safety: Check session exists before accessing properties
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      error: 'Unauthorized access',
    });
  }

  // Role-based access control
  if (req.session.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Access denied: Admin privileges required',
    });
  }

  // Attach admin info to request for downstream use
  req.adminUser = req.session.user.username;
  req.user = {
    id: req.session.user.id,
    username: req.session.user.username,
    role: req.session.user.role,
  };
  next();
=======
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
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
};

/**
 * Verify Voter Authentication
 * Used to protect voter routes (ballot, voting)
<<<<<<< HEAD
 * Includes session invalidation on password change
 */
const verifyVoter = async (req, res, next) => {
  // 1. Check if session exists
  if (!req.session || !req.session.voter) {
    return res.status(401).json({
      error: 'Unauthorized access',
    });
  }

  const { registration_number, login_timestamp } = req.session.voter;

  try {
    const pool = require('../config/db');

    // 2. Fetch last_password_change from database
    const result = await pool.query(
      'SELECT last_password_change FROM Voters WHERE registration_number = $1',
      [registration_number]
    );

    if (result.rows.length === 0) {
      req.session.destroy();
      return res.status(401).json({ error: 'User no longer exists' });
    }

    const lastPasswordChange = result.rows[0].last_password_change;

    // 3. Security Rule: Invalidate sessions created BEFORE the last password change
    // We use a small buffer (1s) to account for database/server clock slight variations
    // during the password reset process itself
    if (lastPasswordChange && login_timestamp) {
      const changeTime = new Date(lastPasswordChange).getTime();
      const sessionTime = new Date(login_timestamp).getTime();

      if (changeTime > sessionTime + 1000) {
        console.log(
          `[AUTH] Session invalidated for voter ${registration_number} due to password change.`
        );
        return req.session.destroy(() => {
          res.status(401).json({
            error: 'Session expired due to password change',
            reauth: true,
          });
        });
      }
    }

    // Attach voter info to request
    req.voterRegNumber = registration_number;
    next();
  } catch (error) {
    console.error('Middleware Verification Error:', error);
    res.status(500).json({ error: 'Server authentication error' });
  }
=======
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
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
};

/**
 * Check if setup is completed
 * Allows access to /setup only if no admins exist
 */
const checkSetupStatus = async (req, res, next) => {
<<<<<<< HEAD
  try {
    const pool = require('../config/db');
    const result = await pool.query('SELECT COUNT(*) as count FROM Admins');
    const adminCount = parseInt(result.rows[0].count);

    if (adminCount > 0) {
      return res.status(403).json({
        error: 'Setup already completed',
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
=======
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
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
};

/**
 * Update Admin Last Active Timestamp
 * Runs on every protected admin route to track online status
 */
const updateLastActive = async (req, res, next) => {
<<<<<<< HEAD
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
  updateLastActive,
=======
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
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
};
