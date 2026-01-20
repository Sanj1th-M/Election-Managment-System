/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Audit Logging Utility
 * =====================================================
 */

const pool = require('../config/db');

/**
 * Log admin action to audit trail
 * @param {string} adminUser - Username of admin performing action
 * @param {string} action - Description of action performed
 */
const logAudit = async (adminUser, action) => {
    try {
        await pool.query(
            'INSERT INTO Audit_Logs (admin_user, action) VALUES ($1, $2)',
            [adminUser, action]
        );
    } catch (error) {
        // Log error but don't throw (audit failure shouldn't break operations)
        if (process.env.NODE_ENV !== 'production') {
            console.error('Audit logging failed:', error);
        }
    }
};

/**
 * Get recent audit logs
 * @param {number} limit - Number of logs to retrieve
 * @returns {Array} Array of audit log entries
 */
const getAuditLogs = async (limit = 100) => {
    try {
        const result = await pool.query(
            'SELECT * FROM Audit_Logs ORDER BY timestamp DESC LIMIT $1',
            [limit]
        );
        return result.rows;
    } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        return [];
    }
};

module.exports = {
    logAudit,
    getAuditLogs
};
