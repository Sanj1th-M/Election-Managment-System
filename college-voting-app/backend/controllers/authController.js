/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Auth Controller
 * =====================================================
 */

const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { logAudit } = require('../utils/auditLog');
const { validatePassword } = require('../utils/passwordValidator');

/**
 * Update Admin Profile
 * Security Rule #1: User ID from req.user (middleware)
 * Security Rule #2: Current password verification
 * Security Rule #3: Username uniqueness validation
 * Security Rule #4: Session regeneration after password change
 */
exports.updateProfile = async (req, res) => {
    try {
        const adminId = req.user.id;
        const { currentPassword, newUsername, newPassword } = req.body;

        if (!currentPassword) {
            return res.status(400).json({ error: 'Current password is required' });
        }

        // Fetch current admin data
        const result = await pool.query(
            'SELECT * FROM Admins WHERE id = $1',
            [adminId]
        );

        if (result.rows.length === 0) {
            // Generic error to prevent username enumeration
            return res.status(401).json({ error: 'Authentication failed' });
        }

        const admin = result.rows[0];

        // Security Rule #2: Verify current password
        const isMatch = await bcrypt.compare(currentPassword, admin.password_hash);
        if (!isMatch) {
            // Generic error to prevent information leakage
            return res.status(401).json({ error: 'Authentication failed' });
        }

        // Prepare updates
        let updateQuery = 'UPDATE Admins SET ';
        let params = [];
        let sets = [];
        let passwordChanged = false;

        // Security Rule #3: Check username uniqueness before updating
        if (newUsername) {
            // Prevent username enumeration by checking if username is already taken
            const existingUser = await pool.query(
                'SELECT id FROM Admins WHERE username = $1 AND id != $2',
                [newUsername, adminId]
            );
            if (existingUser.rows.length > 0) {
                return res.status(400).json({ error: 'Username already exists' });
            }
            params.push(newUsername);
            sets.push(`username = $${params.length}`);
        }

        if (newPassword) {
            // Validate password complexity
            const validation = validatePassword(newPassword);
            if (!validation.isValid) {
                return res.status(400).json({ error: validation.message });
            }

            const salt = await bcrypt.genSalt(12);
            const hashedPassword = await bcrypt.hash(newPassword, salt);
            params.push(hashedPassword);
            sets.push(`password_hash = $${params.length}`);
            passwordChanged = true;
        }

        if (sets.length === 0) {
            return res.status(400).json({ error: 'No updates provided' });
        }

        params.push(adminId);
        updateQuery += sets.join(', ') + ` WHERE id = $${params.length} RETURNING username`;

        const updateResult = await pool.query(updateQuery, params);
        const updatedAdmin = updateResult.rows[0];

        // Security Rule #4: Regenerate session after password change to prevent session fixation
        if (passwordChanged) {
            req.session.regenerate((err) => {
                if (err) {
                    console.error('Session regeneration error:', err);
                    return res.status(500).json({ error: 'Server error during profile update' });
                }

                // Restore user data in new session
                req.session.user = {
                    id: adminId,
                    username: newUsername || updatedAdmin.username,
                    role: 'admin'
                };

                req.session.save((saveErr) => {
                    if (saveErr) {
                        console.error('Session save error:', saveErr);
                        return res.status(500).json({ error: 'Server error during profile update' });
                    }

                    // Log audit
                    logAudit(admin.username, `Updated profile${newUsername ? ' (username changed)' : ''}${passwordChanged ? ' (password changed)' : ''}`).catch(console.error);

                    res.json({
                        message: 'Profile updated successfully',
                        username: updatedAdmin.username
                    });
                });
            });
        } else {
            // Update session if only username changed
            if (newUsername) {
                req.session.user.username = updatedAdmin.username;
            }

            // Log audit
            await logAudit(admin.username, `Updated profile${newUsername ? ' (username changed)' : ''}`);

            res.json({
                message: 'Profile updated successfully',
                username: updatedAdmin.username
            });
        }

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Server error during profile update' });
    }
};

/**
 * Get All Admins Status
 * Security: Strictly select only non-sensitive columns
 * NOTE: Ensure this route is protected by requireAdmin middleware
 */
exports.getAdminsStatus = async (req, res) => {
    try {
        // Reduced PII exposure - removed email and last_ip
        const result = await pool.query(
            'SELECT id, username, last_active_at FROM Admins ORDER BY last_active_at DESC'
        );

        res.json({
            status: 'success',
            count: result.rows.length,
            admins: result.rows
        });
    } catch (error) {
        console.error('Get admins status error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
