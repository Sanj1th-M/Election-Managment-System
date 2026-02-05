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
 * SECURITY: Re-validates role from database to prevent session forgery
 */
const verifyAdmin = async (req, res, next) => {
  // Null-safety: Check session exists before accessing properties
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      error: 'ADMIN-AUTH: Unauthorized access',
    });
  }

  // SECURITY FIX: Re-validate role from database instead of trusting session
  // This prevents privilege escalation via forged session cookies
  try {
    const pool = require('../config/db');
    const roleCheck = await pool.query(
      'SELECT role FROM Admins WHERE id = $1',
      [req.session.user.id]
    );

    // Check if user exists in database and has admin role
    if (roleCheck.rows.length === 0 || roleCheck.rows[0].role !== 'admin') {
      // Log security event for monitoring
      console.error(
        `[SECURITY] Invalid admin session detected for user ID ${req.session.user.id}. ` +
        `Session role: ${req.session.user.role}, DB role: ${roleCheck.rows[0]?.role || 'USER_NOT_FOUND'}. ` +
        `Session destroyed.`
      );

      // Destroy compromised session immediately
      return req.session.destroy(() => {
        res.status(401).json({
          error: 'Session invalid. Please log in again.',
          reauth: true,
        });
      });
    }

    // Attach admin info to request for downstream use
    req.adminUser = req.session.user.username;
    req.user = {
      id: req.session.user.id,
      username: req.session.user.username,
      role: roleCheck.rows[0].role, // Use role from database, not session
    };

    next();
  } catch (error) {
    // Log error for debugging
    console.error('[SECURITY] Database verification error during admin auth:', error.message);

    // Fail securely - deny access on any error
    // Don't reveal internal error details to client
    res.status(500).json({
      error: 'Authentication verification failed. Please try again.'
    });
  }
};

/**
 * Verify Voter Authentication
 * Used to protect voter routes (ballot, voting)
 * Includes session invalidation on password change
 */
const verifyVoter = async (req, res, next) => {
  // 1. Check if session exists
  if (!req.session || !req.session.voter) {
    return res.status(401).json({
      error: 'VOTER-AUTH: Unauthorized access',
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
    // SECURITY FIX: Immediate invalidation (no grace period) prevents race condition attacks
    if (lastPasswordChange && login_timestamp) {
      const changeTime = new Date(lastPasswordChange).getTime();
      const sessionTime = new Date(login_timestamp).getTime();

      if (changeTime > sessionTime) {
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
        error: 'Setup already completed',
      });
    }

    next();
  } catch {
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
  updateLastActive,
};
