/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Voter Controller (Admin Actions)
 * =====================================================
 */

const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { logAudit } = require('../utils/auditLog');
const { validatePassword } = require('../utils/passwordValidator');

/**
 * Add New Voter
 * Admin manually adds a voter with registration number and password
 */
exports.addVoter = async (req, res) => {
    const { registration_number, password } = req.body;

    if (!registration_number || !password) {
        return res.status(400).json({
            error: 'Registration number and password are required'
        });
    }

    // Validate registration number format (10 digits)
    if (!/^\d{10}$/.test(registration_number)) {
        return res.status(400).json({
            error: 'Registration number must be exactly 10 digits'
        });
    }

    // Validate password complexity
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
        return res.status(400).json({
            error: passwordValidation.message
        });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    try {
        await pool.query(
            'INSERT INTO Voters (registration_number, password_hash, name) VALUES ($1, $2, $3)',
            [registration_number, password_hash, req.body.name || 'Student']
        );

        await logAudit(req.adminUser, `Added voter: ${registration_number}`);

        res.status(201).json({
            message: 'Voter added successfully',
            registration_number
        });
    } catch (error) {
        if (error.code === '23505') { // Unique violation
            return res.status(409).json({
                error: 'Voter already exists'
            });
        }
        console.error('Add voter error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Delete Voter
 */
exports.deleteVoter = async (req, res) => {
    const { registration_number } = req.params;

    try {
        const result = await pool.query(
            'DELETE FROM Voters WHERE registration_number = $1 RETURNING registration_number',
            [registration_number]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Voter not found' });
        }

        await logAudit(req.adminUser, `Deleted voter: ${registration_number}`);

        res.json({ message: 'Voter deleted successfully' });
    } catch (error) {
        console.error('Delete voter error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
