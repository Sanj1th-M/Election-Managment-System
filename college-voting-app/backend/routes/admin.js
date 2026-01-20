/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Admin Routes
 * =====================================================
 * All routes protected by requireAdmin middleware
 * All actions logged to audit trail
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { verifyAdmin, updateLastActive } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimit');
const { asyncHandler } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLog');
const { upload, validateUpload, deleteFile } = require('../utils/fileUpload');
const voterController = require('../controllers/voterController');

// Update last active timestamp for any admin action
router.use(updateLastActive);

/**
 * POST /api/admin/login
 * Admin login (rate-limited)
 */
router.post('/login', loginLimiter, asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    // Fetch admin
    const result = await pool.query(
        'SELECT * FROM Admins WHERE username = $1',
        [username]
    );

    if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = result.rows[0];

    // Verify password
    const isValid = await bcrypt.compare(password, admin.password_hash);

    if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Set session using strict RBAC schema
    req.session.user = {
        id: admin.id,
        username: admin.username,
        role: admin.role
    };

    // Log audit
    await logAudit(username, 'Admin login');

    res.json({
        message: 'Login successful',
        admin: {
            username: admin.username,
            role: admin.role
        }
    });
}));

// Apply verifyAdmin middleware to all subsequent routes
router.use(verifyAdmin);

/**
 * POST /api/admin/logout
 * Admin logout
 */
router.post('/logout', asyncHandler(async (req, res) => {
    const username = req.adminUser;

    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Logout failed' });
        }

        logAudit(username, 'Admin logout');
        res.json({ message: 'Logout successful' });
    });
}));

// =====================================================
// POSITION ROUTES
// =====================================================

/**
 * GET /api/admin/positions
 * Get all positions
 */
router.get('/positions', asyncHandler(async (req, res) => {
    const result = await pool.query(
        'SELECT * FROM Positions ORDER BY display_order ASC'
    );

    res.json(result.rows);
}));

/**
 * POST /api/admin/positions
 * Create new position
 */
router.post('/positions', asyncHandler(async (req, res) => {
    const { title, max_votes_allowed, display_order } = req.body;

    if (!title) {
        return res.status(400).json({ error: 'Position title is required' });
    }

    const result = await pool.query(
        'INSERT INTO Positions (title, max_votes_allowed, display_order) VALUES ($1, $2, $3) RETURNING *',
        [title, max_votes_allowed || 1, display_order || 0]
    );

    await logAudit(req.adminUser, `Created position: ${title}`);

    res.status(201).json(result.rows[0]);
}));

/**
 * PUT /api/admin/positions/:id
 * Update position
 */
router.put('/positions/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, max_votes_allowed, display_order } = req.body;

    const result = await pool.query(
        'UPDATE Positions SET title = $1, max_votes_allowed = $2, display_order = $3 WHERE id = $4 RETURNING *',
        [title, max_votes_allowed, display_order, id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Position not found' });
    }

    await logAudit(req.adminUser, `Updated position: ${title} (ID: ${id})`);

    res.json(result.rows[0]);
}));

/**
 * DELETE /api/admin/positions/:id
 * Delete position
 */
router.delete('/positions/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if any votes have been cast for candidates in this position
    const voteCheck = await pool.query(
        `SELECT COUNT(v.id) as vote_count 
         FROM Votes v 
         JOIN Candidates c ON v.candidate_id = c.id 
         WHERE c.position_id = $1`,
        [id]
    );

    const voteCount = parseInt(voteCheck.rows[0].vote_count);

    if (voteCount > 0) {
        return res.status(400).json({
            error: `Cannot delete: ${voteCount} votes have already been cast for this position.`
        });
    }

    const result = await pool.query(
        'DELETE FROM Positions WHERE id = $1 RETURNING title',
        [id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Position not found' });
    }

    await logAudit(req.adminUser, `Deleted position: ${result.rows[0].title} (ID: ${id})`);

    res.json({ message: 'Position deleted successfully' });
}));

// =====================================================
// CANDIDATE ROUTES
// =====================================================

/**
 * GET /api/admin/candidates
 * Get all candidates
 */
router.get('/candidates', asyncHandler(async (req, res) => {
    const result = await pool.query(`
        SELECT c.*, p.title as position_title, e.name as election_name
        FROM Candidates c
        JOIN Positions p ON c.position_id = p.id
        JOIN Elections e ON c.election_id = e.id
        ORDER BY p.display_order, c.name
    `);

    res.json(result.rows);
}));

/**
 * POST /api/admin/candidates
 * Add new candidate (with photo upload)
 */
router.post('/candidates',
    upload.single('photo'),
    validateUpload,
    asyncHandler(async (req, res) => {
        const { name, bio, position_id, election_id } = req.body;

        if (!name || !position_id || !election_id) {
            // Clean up uploaded file if validation fails
            if (req.file) {
                await deleteFile(req.file.filename);
            }
            return res.status(400).json({
                error: 'Name, position, and election are required'
            });
        }

        if (name.length > 50) {
            if (req.file) await deleteFile(req.file.filename);
            return res.status(400).json({ error: 'Candidate name must be 50 characters or less' });
        }

        if (bio && bio.length > 200) {
            if (req.file) await deleteFile(req.file.filename);
            return res.status(400).json({ error: 'Bio must be 200 characters or less' });
        }

        // Photo URL (relative path)
        const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

        const result = await pool.query(
            'INSERT INTO Candidates (name, bio, photo_url, position_id, election_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [name, bio, photo_url, position_id, election_id]
        );

        await logAudit(req.adminUser, `Added candidate: ${name} for position ID ${position_id}`);

        res.status(201).json(result.rows[0]);
    })
);

/**
 * DELETE /api/admin/candidates/:id
 * Delete candidate
 */
router.delete('/candidates/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await pool.query(
        'DELETE FROM Candidates WHERE id = $1 RETURNING name, photo_url',
        [id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Candidate not found' });
    }

    // Delete photo file if exists
    if (result.rows[0].photo_url) {
        const filename = result.rows[0].photo_url.split('/').pop();
        await deleteFile(filename);
    }

    await logAudit(req.adminUser, `Deleted candidate: ${result.rows[0].name} (ID: ${id})`);

    res.json({ message: 'Candidate deleted successfully' });
}));

// =====================================================
// VOTER ROUTES
// =====================================================

/**
 * GET /api/admin/voters
 * Get all voters
 */
router.get('/voters', asyncHandler(async (req, res) => {
    // 1. Get active election
    const electionResult = await pool.query(
        'SELECT id FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    const activeElectionId = electionResult.rows.length > 0 ? electionResult.rows[0].id : null;

    // 2. Query voters with a left join to participation for the active election
    // If no active election, everyone shows 'Registered'
    const result = await pool.query(`
        SELECT 
            v.registration_number, 
            v.created_at,
            CASE 
                WHEN vp.id IS NOT NULL THEN 'Confirmed'
                ELSE 'Registered'
            END as status
        FROM Voters v
        LEFT JOIN voter_participation vp ON v.registration_number = vp.voter_registration_number 
        AND vp.election_id = $1
        ORDER BY v.created_at DESC
    `, [activeElectionId]);

    res.json(result.rows);
}));

/**
 * POST /api/admin/voters
 * Add new voter manually
 */
router.post('/voters', asyncHandler(voterController.addVoter));

/**
 * DELETE /api/admin/voters/:registration_number
 * Delete voter
 */
router.delete('/voters/:registration_number', asyncHandler(voterController.deleteVoter));

// =====================================================
// ELECTION ROUTES
// =====================================================

/**
 * GET /api/admin/elections
 * Get all elections
 */
router.get('/elections', asyncHandler(async (req, res) => {
    const result = await pool.query(
        'SELECT * FROM Elections ORDER BY created_at DESC'
    );

    res.json(result.rows);
}));

/**
 * POST /api/admin/elections
 * Create new election
 */
router.post('/elections', asyncHandler(async (req, res) => {
    const { name, start_date, end_date } = req.body;

    if (!name || !start_date || !end_date) {
        return res.status(400).json({
            error: 'Name, start date, and end date are required'
        });
    }

    if (name.length > 50) {
        return res.status(400).json({
            error: 'Election name must be 50 characters or less'
        });
    }

    const result = await pool.query(
        'INSERT INTO Elections (name, start_date, end_date) VALUES ($1, $2, $3) RETURNING *',
        [name, start_date, end_date]
    );

    await logAudit(req.adminUser, `Created election: ${name}`);

    res.status(201).json(result.rows[0]);
}));

/**
 * POST /api/admin/elections/:id/start
 * Start election
 */
router.post('/elections/:id/start', asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Deactivate all other elections
    await pool.query('UPDATE Elections SET is_active = FALSE');

    // Activate this election
    const result = await pool.query(
        'UPDATE Elections SET is_active = TRUE WHERE id = $1 RETURNING *',
        [id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Election not found' });
    }

    await logAudit(req.adminUser, `Started election: ${result.rows[0].name} (ID: ${id})`);

    res.json({ message: 'Election started successfully', election: result.rows[0] });
}));

/**
 * POST /api/admin/elections/:id/stop
 * Stop election
 */
router.post('/elections/:id/stop', asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await pool.query(
        'UPDATE Elections SET is_active = FALSE WHERE id = $1 RETURNING *',
        [id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Election not found' });
    }

    await logAudit(req.adminUser, `Stopped election: ${result.rows[0].name} (ID: ${id})`);

    res.json({ message: 'Election stopped successfully', election: result.rows[0] });
}));

/**
 * DELETE /api/admin/elections/:id
 * Delete election
 */
router.delete('/elections/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await pool.query(
        'DELETE FROM Elections WHERE id = $1 RETURNING *',
        [id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Election not found' });
    }

    await logAudit(req.adminUser, `Deleted election: ${result.rows[0].name} (ID: ${id})`);

    res.json({ message: 'Election deleted successfully' });
}));

/**
 * GET /api/admin/results
 * Get election results (only when election is stopped)
 */
router.get('/results', asyncHandler(async (req, res) => {
    // Check if there's an active election
    const activeCheck = await pool.query(
        'SELECT id, name FROM Elections WHERE is_active = TRUE'
    );

    if (activeCheck.rows.length > 0) {
        return res.status(403).json({
            error: 'Cannot view results while election is active'
        });
    }

    // Get results grouped by position
    const results = await pool.query(`
        SELECT 
            p.title as position_title,
            c.name as candidate_name,
            c.photo_url,
            COUNT(v.id) as vote_count
        FROM Positions p
        LEFT JOIN Candidates c ON c.position_id = p.id
        LEFT JOIN Votes v ON v.candidate_id = c.id
        GROUP BY p.id, p.title, p.display_order, c.id, c.name, c.photo_url
        ORDER BY p.display_order, vote_count DESC
    `);

    await logAudit(req.adminUser, 'Viewed election results');

    res.json(results.rows);
}));

/**
 * GET /api/admin/audit-logs
 * Get audit logs
 */
router.get('/audit-logs', asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit) || 100;

    const result = await pool.query(
        'SELECT * FROM Audit_Logs ORDER BY timestamp DESC LIMIT $1',
        [limit]
    );

    res.json(result.rows);
}));

module.exports = router;
