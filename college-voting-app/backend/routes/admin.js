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
const { loginLimiter, apiLimiter } = require('../middleware/rateLimit');
const { asyncHandler } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLog');
const { upload, validateUpload, processImage } = require('../utils/fileUpload');
const { uploadLimiter } = require('../middleware/uploadRateLimit');
const voterController = require('../controllers/voterController');
const {
  validateString,
  validatePositiveInteger,
  validateDateRange,
} = require('../utils/inputValidator');

// Update last active timestamp for any admin action
router.use(updateLastActive);

/**
 * POST /api/admin/login
 * Admin login (rate-limited)
 */
router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Fetch admin
    const result = await pool.query('SELECT * FROM Admins WHERE username = $1', [username]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = result.rows[0];

    // Verify password
    const isValid = await bcrypt.compare(password, admin.password_hash);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // SECURITY FIX: Regenerate session to prevent session fixation attacks
    req.session.regenerate((err) => {
      if (err) {
        console.error('Session regeneration failed:', err);
        return res.status(500).json({ error: 'Login failed' });
      }

      // Set session using strict RBAC schema
      req.session.user = {
        id: admin.id,
        username: admin.username,
        role: admin.role,
      };

      // Save session before sending response
      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('Session save failed:', saveErr);
          return res.status(500).json({ error: 'Login failed' });
        }

        // Log audit
        logAudit(username, 'Admin login');

        res.json({
          message: 'Login successful',
          admin: {
            username: admin.username,
            role: admin.role,
          },
        });
      });
    });
  })
);

// Apply verifyAdmin middleware to all subsequent routes
router.use(verifyAdmin);

/**
 * POST /api/admin/logout
 * Admin logout
 */
router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const username = req.adminUser;

    req.session.destroy(err => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }

      logAudit(username, 'Admin logout');
      res.json({ message: 'Logout successful' });
    });
  })
);

// =====================================================
// POSITION ROUTES
// =====================================================

/**
 * GET /api/admin/positions
 * Get all positions
 */
router.get(
  '/positions',
  asyncHandler(async (req, res) => {
    const result = await pool.query('SELECT * FROM Positions ORDER BY display_order ASC');

    res.json(result.rows);
  })
);

/**
 * POST /api/admin/positions
 * Create new position
 */
router.post(
  '/positions',
  apiLimiter,
  asyncHandler(async (req, res) => {
    const { title, max_votes_allowed, display_order } = req.body;

    // Validate title (1-100 chars, alphanumeric + spaces)
    const titleValidation = validateString(title, 'Position title', 1, 100, /^[a-zA-Z0-9\s&-]+$/);
    if (!titleValidation.isValid) {
      return res.status(400).json({ error: titleValidation.error });
    }

    // Additional Check: Must contain at least one letter (cannot be purely numeric)
    if (!/[a-zA-Z]/.test(titleValidation.value)) {
      return res.status(400).json({ error: 'Position title must contain at least one letter' });
    }

    // Validate max_votes_allowed (1-99)
    const maxVotesValidation = validatePositiveInteger(
      max_votes_allowed || 1,
      'Max votes allowed',
      1,
      99
    );
    if (!maxVotesValidation.isValid) {
      return res.status(400).json({ error: maxVotesValidation.error });
    }

    // Validate display_order (0-99)
    const displayOrderValidation = validatePositiveInteger(
      display_order || 0,
      'Display order',
      0,
      99
    );
    if (!displayOrderValidation.isValid) {
      return res.status(400).json({ error: displayOrderValidation.error });
    }

    const result = await pool.query(
      'INSERT INTO Positions (title, max_votes_allowed, display_order) VALUES ($1, $2, $3) RETURNING *',
      [titleValidation.value, maxVotesValidation.value, displayOrderValidation.value]
    );

    await logAudit(req.adminUser, `Created position: ${titleValidation.value}`);

    res.status(201).json(result.rows[0]);
  })
);

/**
 * PUT /api/admin/positions/:id
 * Update position
 */
router.put(
  '/positions/:id',
  apiLimiter,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, max_votes_allowed, display_order } = req.body;

    // Validate title
    const titleValidation = validateString(title, 'Position title', 1, 100, /^[a-zA-Z0-9\s&-]+$/);
    if (!titleValidation.isValid) {
      return res.status(400).json({ error: titleValidation.error });
    }

    // Validate max_votes_allowed
    const maxVotesValidation = validatePositiveInteger(
      max_votes_allowed,
      'Max votes allowed',
      1,
      99
    );
    if (!maxVotesValidation.isValid) {
      return res.status(400).json({ error: maxVotesValidation.error });
    }

    // Validate display_order
    const displayOrderValidation = validatePositiveInteger(display_order, 'Display order', 0, 99);
    if (!displayOrderValidation.isValid) {
      return res.status(400).json({ error: displayOrderValidation.error });
    }

    const result = await pool.query(
      'UPDATE Positions SET title = $1, max_votes_allowed = $2, display_order = $3 WHERE id = $4 RETURNING *',
      [titleValidation.value, maxVotesValidation.value, displayOrderValidation.value, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Position not found' });
    }

    await logAudit(req.adminUser, `Updated position: ${titleValidation.value} (ID: ${id})`);

    res.json(result.rows[0]);
  })
);

/**
 * DELETE /api/admin/positions/:id
 * Delete position
 */
router.delete(
  '/positions/:id',
  asyncHandler(async (req, res) => {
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
        error: `Cannot delete: ${voteCount} votes have already been cast for this position.`,
      });
    }

    const result = await pool.query('DELETE FROM Positions WHERE id = $1 RETURNING title', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Position not found' });
    }

    await logAudit(req.adminUser, `Deleted position: ${result.rows[0].title} (ID: ${id})`);

    res.json({ message: 'Position deleted successfully' });
  })
);

// =====================================================
// CANDIDATE ROUTES
// =====================================================

/**
 * GET /api/admin/candidates
 * Get all candidates
 */
router.get(
  '/candidates',
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
        SELECT c.*, p.title as position_title, e.name as election_name
        FROM Candidates c
        JOIN Positions p ON c.position_id = p.id
        JOIN Elections e ON c.election_id = e.id
        ORDER BY p.display_order, c.name
    `);

    res.json(result.rows);
  })
);

/**
 * POST /api/admin/candidates
 * Add new candidate (with photo upload)
 */
router.post(
  '/candidates',
  uploadLimiter, // Rate limit uploads
  upload.single('photo'), // Handle file upload
  validateUpload, // Validate file type (magic numbers)
  processImage, // Process image (EXIF strip, resize, WebP)
  asyncHandler(async (req, res) => {
    const { name, bio, position_id, election_id } = req.body;

    // Validate candidate name (1-50 chars, letters + spaces)
    const nameValidation = validateString(name, 'Candidate name', 1, 50, /^[a-zA-Z\s.'-]+$/);
    if (!nameValidation.isValid) {
      return res.status(400).json({ error: nameValidation.error });
    }

    // Validate bio if provided (max 200 chars)
    let sanitizedBio = null;
    if (bio) {
      const bioValidation = validateString(bio, 'Bio', 0, 200);
      if (!bioValidation.isValid) {
        return res.status(400).json({ error: bioValidation.error });
      }
      sanitizedBio = bioValidation.value;
    }

    // Validate position_id and election_id
    const positionValidation = validatePositiveInteger(position_id, 'Position ID', 1, 1000000);
    if (!positionValidation.isValid) {
      return res.status(400).json({ error: positionValidation.error });
    }

    const electionValidation = validatePositiveInteger(election_id, 'Election ID', 1, 1000000);
    if (!electionValidation.isValid) {
      return res.status(400).json({ error: electionValidation.error });
    }

    // Check for duplicate candidate (same name, position, and election)
    const duplicateCheck = await pool.query(
      'SELECT id FROM Candidates WHERE name = $1 AND position_id = $2 AND election_id = $3',
      [nameValidation.value, positionValidation.value, electionValidation.value]
    );

    if (duplicateCheck.rows.length > 0) {
      return res
        .status(400)
        .json({
          error: 'Candidate with this name already exists for this position in this election',
        });
    }

    // Use Base64 string from memory processing
    const photo_url = req.file ? req.file.base64 : null;

    const result = await pool.query(
      'INSERT INTO Candidates (name, bio, photo_url, position_id, election_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [
        nameValidation.value,
        sanitizedBio,
        photo_url,
        positionValidation.value,
        electionValidation.value,
      ]
    );

    await logAudit(
      req.adminUser,
      `Added candidate: ${nameValidation.value} for position ID ${positionValidation.value}`
    );

    res.status(201).json(result.rows[0]);
  })
);

/**
 * DELETE /api/admin/candidates/:id
 * Delete candidate
 */
router.delete(
  '/candidates/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM Candidates WHERE id = $1 RETURNING name, photo_url',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Delete photo file if exists (handled by database cascade or gc in future, but here we just delete the row)
    // No physical file to delete with Base64 storage

    await logAudit(req.adminUser, `Deleted candidate: ${result.rows[0].name} (ID: ${id})`);

    res.json({ message: 'Candidate deleted successfully' });
  })
);

// =====================================================
// VOTER ROUTES
// =====================================================

/**
 * GET /api/admin/voters
 * Get all voters
 */
router.get(
  '/voters',
  asyncHandler(async (req, res) => {
    // 1. Get active election
    const electionResult = await pool.query(
      'SELECT id FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    const activeElectionId = electionResult.rows.length > 0 ? electionResult.rows[0].id : null;

    // 2. Query voters with a left join to participation for the active election
    // If no active election, everyone shows 'Registered'
    const result = await pool.query(
      `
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
    `,
      [activeElectionId]
    );

    res.json(result.rows);
  })
);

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
router.get(
  '/elections',
  asyncHandler(async (req, res) => {
    // Check for and auto-stop any expired active elections
    const activeElections = await pool.query(
      'SELECT id, end_date FROM Elections WHERE is_active = TRUE'
    );

    const { isPastDeadlineIST } = require('../utils/timeUtils');

    for (const election of activeElections.rows) {
      if (isPastDeadlineIST(election.end_date)) {
        await pool.query('UPDATE Elections SET is_active = FALSE WHERE id = $1', [election.id]);
        await logAudit(req.adminUser, `Auto-stopped election (expired): ID ${election.id}`);
      }
    }

    const result = await pool.query('SELECT * FROM Elections ORDER BY created_at DESC');

    res.json(result.rows);
  })
);

/**
 * POST /api/admin/elections
 * Create new election
 */
router.post(
  '/elections',
  asyncHandler(async (req, res) => {
    const { name, start_date, end_date } = req.body;

    // Validate election name (1-50 chars, alphanumeric + spaces)
    const nameValidation = validateString(name, 'Election name', 1, 50, /^[a-zA-Z0-9\s&-]+$/);
    if (!nameValidation.isValid) {
      return res.status(400).json({ error: nameValidation.error });
    }

    // Validate date range
    const dateRangeValidation = validateDateRange(start_date, end_date);
    if (!dateRangeValidation.isValid) {
      return res.status(400).json({ error: dateRangeValidation.error });
    }

    const result = await pool.query(
      'INSERT INTO Elections (name, start_date, end_date) VALUES ($1, $2, $3) RETURNING *',
      [nameValidation.value, start_date, end_date]
    );

    await logAudit(req.adminUser, `Created election: ${nameValidation.value}`);

    res.status(201).json(result.rows[0]);
  })
);

/**
 * POST /api/admin/elections/:id/start
 * Start election
 */
router.post(
  '/elections/:id/start',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { isPastDeadlineIST } = require('../utils/timeUtils');

    // 1. Check if election exists and is not expired
    const electionCheck = await pool.query('SELECT * FROM Elections WHERE id = $1', [id]);

    if (electionCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    const election = electionCheck.rows[0];

    if (isPastDeadlineIST(election.end_date)) {
      return res.status(400).json({
        error: 'Cannot start this election: The election end time has passed.',
      });
    }

    // 2. Deactivate all other elections
    await pool.query('UPDATE Elections SET is_active = FALSE');

    // 3. Activate this election
    const result = await pool.query(
      'UPDATE Elections SET is_active = TRUE WHERE id = $1 RETURNING *',
      [id]
    );

    await logAudit(req.adminUser, `Started election: ${result.rows[0].name} (ID: ${id})`);

    res.json({ message: 'Election started successfully', election: result.rows[0] });
  })
);

/**
 * POST /api/admin/elections/:id/stop
 * Stop election
 */
router.post(
  '/elections/:id/stop',
  asyncHandler(async (req, res) => {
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
  })
);

/**
 * DELETE /api/admin/elections/:id
 * Delete election
 */
router.delete(
  '/elections/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM Elections WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    await logAudit(req.adminUser, `Deleted election: ${result.rows[0].name} (ID: ${id})`);

    res.json({ message: 'Election deleted successfully' });
  })
);

/**
 * GET /api/admin/results
 * Get election results (only when election is stopped)
 */
router.get(
  '/results',
  asyncHandler(async (req, res) => {
    const { isPastDeadlineIST } = require('../utils/timeUtils');

    // Auto-stop any expired active elections before checking
    const activeElections = await pool.query(
      'SELECT id, end_date FROM Elections WHERE is_active = TRUE'
    );

    for (const election of activeElections.rows) {
      if (isPastDeadlineIST(election.end_date)) {
        await pool.query('UPDATE Elections SET is_active = FALSE WHERE id = $1', [election.id]);
        await logAudit(req.adminUser, `Auto-stopped election (expired): ID ${election.id}`);
      }
    }

    // Check if any elections exist at all
    const electionsExistCheck = await pool.query('SELECT id FROM Elections LIMIT 1');

    if (electionsExistCheck.rows.length === 0) {
      return res.status(404).json({
        error: 'No election started',
      });
    }

    // Check if there's an active election
    const activeCheck = await pool.query('SELECT id, name FROM Elections WHERE is_active = TRUE');

    if (activeCheck.rows.length > 0) {
      return res.status(403).json({
        error: 'Cannot view results while election is active',
      });
    }

    // Check if at least one election has ended (inactive AND past end_date)
    const endedElectionCheck = await pool.query(
      'SELECT id FROM Elections WHERE is_active = FALSE AND end_date < NOW() LIMIT 1'
    );

    if (endedElectionCheck.rows.length === 0) {
      return res.status(403).json({
        error: 'No election has ended yet',
      });
    }

    // Get results grouped by position (only positions with candidates)
    const results = await pool.query(`
        SELECT 
            p.title as position_title,
            c.name as candidate_name,
            c.photo_url,
            COUNT(v.id) as vote_count
        FROM Positions p
        INNER JOIN Candidates c ON c.position_id = p.id
        LEFT JOIN Votes v ON v.candidate_id = c.id
        GROUP BY p.id, p.title, p.display_order, c.id, c.name, c.photo_url
        ORDER BY p.display_order, vote_count DESC
    `);

    await logAudit(req.adminUser, 'Viewed election results');

    res.json(results.rows);
  })
);

/**
 * GET /api/admin/export-results
 * Export election results as structured JSON for PDF generation
 * Protected by verifyAdmin (global), rate-limited by apiLimiter
 * Logs to Audit_Logs for transparency
 */
router.get(
  '/export-results',
  apiLimiter,
  asyncHandler(async (req, res) => {
    const { isPastDeadlineIST } = require('../utils/timeUtils');

    // Auto-stop any expired active elections before checking
    const activeElections = await pool.query(
      'SELECT id, end_date FROM Elections WHERE is_active = TRUE'
    );

    for (const election of activeElections.rows) {
      if (isPastDeadlineIST(election.end_date)) {
        await pool.query('UPDATE Elections SET is_active = FALSE WHERE id = $1', [election.id]);
        await logAudit(req.adminUser, `Auto-stopped election (expired): ID ${election.id}`);
      }
    }

    // Check if any election has ended
    const endedElectionCheck = await pool.query(
      'SELECT id FROM Elections WHERE is_active = FALSE AND end_date < NOW() LIMIT 1'
    );

    if (endedElectionCheck.rows.length === 0) {
      return res.status(403).json({
        error: 'No completed election found. Results can only be exported after an election ends.',
      });
    }

    // Block export while an election is live
    const activeCheck = await pool.query('SELECT id FROM Elections WHERE is_active = TRUE');
    if (activeCheck.rows.length > 0) {
      return res.status(403).json({
        error: 'Cannot export results while an election is active.',
      });
    }

    // Aggregate vote counts with per-position percentage using a window function
    // Parameterized query — no template literals (OWASP A03 compliance)
    const results = await pool.query(`
      SELECT
        p.title          AS position_title,
        c.name           AS candidate_name,
        COUNT(v.id)      AS vote_count,
        ROUND(
          COUNT(v.id) * 100.0 /
          NULLIF(SUM(COUNT(v.id)) OVER (PARTITION BY p.id), 0),
        2) AS percentage
      FROM Positions p
      INNER JOIN Candidates c ON c.position_id = p.id
      LEFT JOIN  Votes v     ON v.candidate_id = c.id
      GROUP BY p.id, p.title, p.display_order, c.id, c.name
      ORDER BY p.display_order, vote_count DESC
    `);

    // Log the export action for audit transparency
    await logAudit(req.adminUser, `Exported election results PDF`);

    res.json({
      metadata: {
        adminId: req.adminUser,
        exportedAt: new Date().toISOString(),
      },
      results: results.rows,
    });
  })
);

/**
 * GET /api/admin/audit-logs
 * Get audit logs with pagination
 * SECURITY FIX: Strict integer validation to prevent injection
 */
router.get(
  '/audit-logs',
  asyncHandler(async (req, res) => {
    // SECURITY FIX: Strict integer validation for pagination
    // Prevents SQL injection and integer overflow attacks
    let limit = parseInt(req.query.limit, 10);

    // Validate limit is a positive integer within safe range
    // Use strict checks to prevent NaN, Infinity, or malicious values
    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
      limit = 100; // Safe default
    }

    // Query uses parameterized statement (already safe from SQL injection)
    const result = await pool.query(
      'SELECT * FROM Audit_Logs ORDER BY timestamp DESC LIMIT $1',
      [limit]
    );

    res.json(result.rows);
  })
);

module.exports = router;
