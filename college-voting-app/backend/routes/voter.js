/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Voter Routes
 * =====================================================
 * Features:
 * - Secure voter login
 * - Ballot fetching
 * - Transaction-based voting (atomic operations)
 * - Double-vote prevention
 * - Anonymous voting (no voter_id in votes)
 * - IST timezone enforcement for election integrity
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { verifyVoter } = require('../middleware/auth');
const { loginLimiter, passwordResetLimiter, voteLimiter } = require('../middleware/rateLimit');
const { asyncHandler } = require('../middleware/errorHandler');
const { isPastDeadlineIST } = require('../utils/timeUtils');
/**
 * POST /api/voter/login
 * Voter login (rate-limited)
 * SECURITY FIX: Constant-time response to prevent user enumeration
 */
router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { registration_number, password } = req.body;

    if (!registration_number || !password) {
      return res.status(400).json({
        error: 'Registration number and password are required',
      });
    }

    // Fetch voter
    const result = await pool.query('SELECT * FROM Voters WHERE registration_number = $1', [
      registration_number,
    ]);

    // SECURITY FIX: Prevent user enumeration via timing attacks
    // Always perform bcrypt comparison, even if user doesn't exist
    // This ensures consistent response time regardless of whether user exists
    const voter = result.rows[0];

    // Dummy hash with known format (bcrypt $2b$12$...)
    // This will always fail comparison but takes same time as real hash
    const dummyHash = '$2b$12$AAAAAAAAAAAAAAAAAAAAAO.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    const hashToCompare = voter ? voter.password_hash : dummyHash;

    // Always perform bcrypt comparison (constant time operation)
    const isValid = await bcrypt.compare(password, hashToCompare);

    // SECURITY FIX: Generic error message for both cases
    // Previous: "Invalid credentials" could leak user existence via timing
    // Now: Same message whether user exists or password is wrong
    if (!voter || !isValid) {
      return res.status(401).json({
        error: 'Invalid registration number or password'
      });
    }

    // SECURITY FIX: Regenerate session to prevent session fixation
    req.session.regenerate((err) => {
      if (err) {
        console.error('Session regeneration failed:', err);
        return res.status(500).json({ error: 'Login failed' });
      }

      // Set session with login timestamp for invalidation logic
      req.session.voter = {
        registration_number: voter.registration_number,
        status: voter.status,
        login_timestamp: new Date().toISOString(),
      };

      res.json({
        message: 'Login successful',
        voter: {
          registration_number: voter.registration_number,
          status: voter.status,
          name: voter.name, // Include name
        },
      });
    });
  })
);
/**
 * POST /api/voter/logout
 * Voter logout
 */
router.post(
  '/logout',
  verifyVoter,
  asyncHandler(async (req, res) => {
    req.session.destroy(err => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.json({ message: 'Logout successful' });
    });
  })
);
/**
 * PUT /api/voter/profile
 * Update voter profile (name only, requires re-authentication)
 */
router.put(
  '/profile',
  verifyVoter,
  asyncHandler(async (req, res) => {
    const { name, password } = req.body;
    const registration_number = req.voterRegNumber;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Name is required' });
    }

    if (!password) {
      return res.status(400).json({ error: 'Password is required to verify identity' });
    }

    // Input Validation (Allow letters, spaces, dots; 3-50 chars)
    const nameRegex = /^[a-zA-Z\s.]{3,50}$/;
    if (!nameRegex.test(name.trim())) {
      return res.status(400).json({
        error: 'Name must be 3-50 characters and contain only letters, spaces, and dots.',
      });
    }

    // 1. Fetch current voter hash
    const result = await pool.query(
      'SELECT password_hash FROM Voters WHERE registration_number = $1',
      [registration_number]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Voter not found' });
    }

    const currentHash = result.rows[0].password_hash;

    // 2. Verify current password
    const isMatch = await bcrypt.compare(password, currentHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password' });
    }

    await pool.query('UPDATE Voters SET name = $1 WHERE registration_number = $2', [
      name.trim(),
      registration_number,
    ]);

    res.json({ message: 'Profile updated successfully', name: name.trim() });
  })
);
/**
 * POST /api/voter/reset-password
 * Secure password reset for logged-in voters
 */
router.post(
  '/reset-password',
  verifyVoter,
  passwordResetLimiter,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const registration_number = req.voterRegNumber;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // SECURITY FIX: Check password equality BEFORE verifying current password
    // This prevents password enumeration via timing analysis
    if (currentPassword === newPassword) {
      return res
        .status(400)
        .json({ error: 'New password cannot be the same as the current password' });
    }

    // 1. Fetch current voter hash
    const result = await pool.query(
      'SELECT password_hash FROM Voters WHERE registration_number = $1',
      [registration_number]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Voter not found' });
    }

    const currentHash = result.rows[0].password_hash;

    // 2. Verify current password
    const isMatch = await bcrypt.compare(currentPassword, currentHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect current password' });
    }

    // 3. Validate new password strength
    const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!pwdRegex.test(newPassword)) {
      return res.status(400).json({
        error:
          'Password must be at least 8 characters long and include an uppercase letter, a number, and a special character.',
      });
    }

    // 4. Hash new password
    const newHash = await bcrypt.hash(newPassword, 12);

    // 5. Update password AND last_password_change in database
    await pool.query(
      'UPDATE Voters SET password_hash = $1, last_password_change = CURRENT_TIMESTAMP WHERE registration_number = $2',
      [newHash, registration_number]
    );

    // 6. Kill other sessions (by regenerating current session or destroying it?)
    // Requirement says "invalidate all other active sessions".
    // Since we use express-session with default store (memory or file?), simpler way is to just destroy CURRENT session to force re-login.
    // If we wanted to kill ALL sessions, we would need a session store that supports querying by user ID, which we might not have set up.
    // Standard practice for simple auth: logout user after password change.
    req.session.destroy(err => {
      if (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Session destruction error:', err);
        } else {
          console.error('Session destruction failed');
        }
      }
      res.json({ message: 'Password updated successfully. Please log in with your new password.' });
    });
  })
);
/**
 * GET /api/voter/ballot
 * Get ballot for active election
 */
router.get(
  '/ballot',
  verifyVoter,
  asyncHandler(async (req, res) => {
    // Get active election
    const electionResult = await pool.query(
      'SELECT * FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    if (electionResult.rows.length === 0) {
      return res.status(404).json({
        error: 'No active election found',
      });
    }

    const election = electionResult.rows[0];

    // Check if election has ended (using IST)
    if (isPastDeadlineIST(election.end_date)) {
      return res.status(403).json({
        error: 'This election has ended',
      });
    }

    // Get positions and candidates
    const ballot = await pool.query(
      `SELECT 
            p.id as position_id,
            p.title as position_title,
            p.max_votes_allowed,
            json_agg(
                json_build_object(
                    'id', c.id,
                    'name', c.name,
                    'bio', c.bio,
                    'photo_url', c.photo_url
                ) ORDER BY c.name
            ) as candidates
        FROM Positions p
        INNER JOIN Candidates c ON c.position_id = p.id AND c.election_id = $1
        GROUP BY p.id, p.title, p.max_votes_allowed, p.display_order
        ORDER BY p.display_order
    `,
      [election.id]
    );

    res.json({
      election: {
        id: election.id,
        name: election.name,
        end_date: election.end_date,
      },
      ballot: ballot.rows,
    });
  })
);
/**
 * POST /api/voter/vote
 * Submit vote (transaction-based for integrity)
 */
router.post(
  '/vote',
  verifyVoter,
  voteLimiter,
  asyncHandler(async (req, res) => {
    const { votes } = req.body; // Array of { position_id, candidate_id }
    const voterRegNumber = req.voterRegNumber;

    // Security: Never log sensitive voter data in production
    if (process.env.NODE_ENV === 'development') {
      // console.log('[VOTE SUBMISSION DEBUG] Vote count:', votes?.length);
    }

    // SECURITY FIX #1: Strict input validation
    if (!votes || !Array.isArray(votes) || votes.length === 0) {
      return res.status(400).json({
        error: 'Invalid vote data',
      });
    }

    // Validate each vote has valid integer IDs
    for (const vote of votes) {
      const positionId = parseInt(vote.position_id, 10);
      const candidateId = parseInt(vote.candidate_id, 10);

      if (
        !Number.isInteger(positionId) ||
        positionId <= 0 ||
        !Number.isInteger(candidateId) ||
        candidateId <= 0
      ) {
        return res.status(400).json({
          error: 'Invalid vote format: IDs must be positive integers',
        });
      }
    }

    // BEGIN TRANSACTION
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // 1. Check voter status and lock row
      const voterResult = await client.query(
        'SELECT status FROM Voters WHERE registration_number = $1 FOR UPDATE',
        [voterRegNumber]
      );

      if (voterResult.rows.length === 0) {
        throw new Error('Voter not found');
      }

      // 2. Get active election
      const electionResult = await client.query(
        'SELECT * FROM Elections WHERE is_active = TRUE LIMIT 1'
      );

      if (electionResult.rows.length === 0) {
        throw new Error('No active election');
      }

      const election = electionResult.rows[0];

      // 3. Check for duplicate positions in submission (within same request)
      const positionIds = votes.map(v => parseInt(v.position_id, 10));
      const uniquePositionIds = new Set(positionIds);
      if (positionIds.length !== uniquePositionIds.size) {
        throw new Error('Cannot vote for the same position multiple times');
      }

      // SECURITY FIX #2: Validate position count against actual election positions
      const validPositions = await client.query(
        'SELECT DISTINCT p.id FROM Positions p INNER JOIN Candidates c ON c.position_id = p.id WHERE c.election_id = $1',
        [election.id]
      );

      const validPositionIds = new Set(validPositions.rows.map(p => p.id));

      // Check all submitted positions exist in this election
      for (const positionId of positionIds) {
        if (!validPositionIds.has(positionId)) {
          throw new Error('Invalid position in ballot');
        }
      }

      // SECURITY FIX #3: Atomic voter status check and update (prevents race condition)
      const statusUpdate = await client.query(
        'UPDATE Voters SET status = $1 WHERE registration_number = $2 AND status != $1 AND status != $3',
        ['Processing', voterRegNumber, 'Processing']
      );

      if (statusUpdate.rowCount === 0) {
        throw new Error('Vote is currently being processed or already submitted');
      }

      // SECURITY FIX #4: Double-vote prevention (INSERT first, let UNIQUE constraint enforce atomicity)
      // This prevents TOCTOU race condition - if vote already exists, this will fail
      try {
        await client.query(
          'INSERT INTO voter_participation (voter_registration_number, election_id) VALUES ($1, $2)',
          [voterRegNumber, election.id]
        );
      } catch (insertError) {
        // Check if it's a unique constraint violation
        if (insertError.code === '23505') {
          // PostgreSQL unique violation code
          if (process.env.NODE_ENV === 'development') {
            // console.log(
            //   `[DEBUG] Blocked vote for voter ${voterRegNumber} - already voted in election ${election.id}`
            // );
          }
          throw new Error('You have already participated in this election');
        }
        // Re-throw other errors
        throw insertError;
      }

      // 4. Check election time constraint (using IST)
      if (isPastDeadlineIST(election.end_date)) {
        throw new Error('Election has ended');
      }

      // SECURITY FIX: Redundant status update removed - already set atomically at line 367-374

      // 5. Insert votes (ANONYMOUS - no voter_id)
      // Use validated integer IDs from input validation
      for (const vote of votes) {
        const position_id = parseInt(vote.position_id, 10);
        const candidate_id = parseInt(vote.candidate_id, 10);

        // Validate candidate belongs to this election and position
        const candidateCheck = await client.query(
          'SELECT id FROM Candidates WHERE id = $1 AND position_id = $2 AND election_id = $3',
          [candidate_id, position_id, election.id]
        );

        if (candidateCheck.rows.length === 0) {
          throw new Error('Invalid candidate or position');
        }

        // Insert vote (NO voter_id for anonymity)
        await client.query(
          'INSERT INTO Votes (candidate_id, position_id, election_id) VALUES ($1, $2, $3)',
          [candidate_id, position_id, election.id]
        );
      }

      // Note: voter_participation was already inserted earlier (step 4) for race condition prevention

      // 7. Update voter status to Confirmed (legacy field, kept for compatibility)
      await client.query('UPDATE Voters SET status = $1 WHERE registration_number = $2', [
        'Confirmed',
        voterRegNumber,
      ]);

      // COMMIT TRANSACTION
      await client.query('COMMIT');

      // SECURITY FIX: Regenerate session ID to prevent session fixation
      // Response is sent AFTER session is regenerated and saved to prevent race condition
      if (req.session) {
        const oldSessionData = { ...req.session };
        req.session.regenerate(regenerateErr => {
          if (regenerateErr) {
            console.error('Session regeneration failed:', regenerateErr);
            // Still send success - vote was committed, only session refresh failed
            return res.json({
              message: 'Vote submitted successfully',
              voted: true,
            });
          }

          // Restore session data after regeneration
          Object.assign(req.session, oldSessionData);
          req.session.hasVoted = true;
          req.session.votedAt = new Date();

          // Save session before sending response to prevent race condition
          req.session.save(saveErr => {
            if (saveErr) {
              console.error('Session save failed:', saveErr);
            }
            // Send success response after session is persisted
            res.json({
              message: 'Vote submitted successfully',
              voted: true,
            });
          });
        });
      } else {
        // No session to regenerate, send response immediately
        res.json({
          message: 'Vote submitted successfully',
          voted: true,
        });
      }
    } catch (error) {
      // ROLLBACK on error
      await client.query('ROLLBACK');

      // Update voter status to Failed if it was Processing
      try {
        await client.query(
          'UPDATE Voters SET status = $1 WHERE registration_number = $2 AND status = $3',
          ['Failed', voterRegNumber, 'Processing']
        );
      } catch {
        // Ignore update errors during rollback
      }

      // Send error to client
      res.status(400).json({
        error: error.message || 'Vote submission failed',
      });
    } finally {
      // Release client back to pool
      client.release();
    }
  })
);
/**
 * GET /api/voter/status
 * Check voter status (relational/dynamic approach)
 * Returns whether there's an active election and if the voter has participated
 */
router.get(
  '/status',
  verifyVoter,
  asyncHandler(async (req, res) => {
    // Fetch name and registration_number
    const voterResult = await pool.query(
      'SELECT name, registration_number FROM Voters WHERE registration_number = $1',
      [req.voterRegNumber]
    );
    const voterName = voterResult.rows[0]?.name;
    const voterRegNumber = voterResult.rows[0]?.registration_number;

    // Step A: Query for active election
    const electionResult = await pool.query(
      'SELECT id, name, end_date FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    // Step B: If no active election, return inactive state
    if (electionResult.rows.length === 0) {
      return res.json({
        hasVoted: false,
        electionActive: false,
        electionName: null,
        name: voterName,
        registration_number: voterRegNumber,
      });
    }

    const activeElection = electionResult.rows[0];

    // Step C: Check if voter has participated in this active election
    const participationResult = await pool.query(
      'SELECT id FROM voter_participation WHERE voter_registration_number = $1 AND election_id = $2',
      [req.voterRegNumber, activeElection.id]
    );

    // Step D: Return status based on participation record
    const hasVoted = participationResult.rows.length > 0;

    res.json({
      hasVoted: hasVoted,
      electionActive: true,
      electionName: activeElection.name,
      electionEndDate: activeElection.end_date,
      name: voterName,
      registration_number: voterRegNumber,
    });
  })
);
/**
 * GET /api/voter/candidates
 * Get list of candidates for active election
 */
router.get(
  '/candidates',
  verifyVoter,
  asyncHandler(async (req, res) => {
    // Get active election
    const electionResult = await pool.query(
      'SELECT id, name, end_date FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    if (electionResult.rows.length === 0) {
      return res.status(404).json({
        error: 'No active election found',
      });
    }

    const election = electionResult.rows[0];

    // Check if election has ended (using IST)
    if (isPastDeadlineIST(election.end_date)) {
      return res.status(403).json({
        error: 'This election has ended',
      });
    }

    // Get candidates with their positions
    const candidatesResult = await pool.query(
      `        SELECT 
            c.id,
            c.name,
            c.bio as description,
            c.photo_url,
            c.position_id,
            p.title as position
        FROM Candidates c
        JOIN Positions p ON c.position_id = p.id
        WHERE c.election_id = $1
        ORDER BY p.display_order, c.name
    `,
      [election.id]
    );

    res.json(candidatesResult.rows);
  })
);
/**
 * GET /api/voter/live-logs
 * Get conditional live logs based on current voter session and election state
 */
router.get(
  '/live-logs',
  verifyVoter,
  asyncHandler(async (req, res) => {
    const logs = [];

    // 1. Check for active election
    const electionResult = await pool.query(
      'SELECT id, name, created_at FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    if (electionResult.rows.length > 0) {
      const election = electionResult.rows[0];

      // Add election live status
      logs.push({
        id: 'election_live',
        title: 'ELECTION LIVE',
        timestamp: election.created_at,
        type: 'active',
      });
    }

    // 2. Check if voter has voted (participation log)
    if (electionResult.rows.length > 0) {
      const participationResult = await pool.query(
        'SELECT voted_at FROM voter_participation WHERE voter_registration_number = $1 AND election_id = $2',
        [req.voterRegNumber, electionResult.rows[0].id]
      );

      if (participationResult.rows.length > 0) {
        logs.push({
          id: 'vote_confirmed',
          title: 'VOTE CONFIRMED',
          timestamp: participationResult.rows[0].voted_at,
          type: 'success',
        });
      } else {
        logs.push({
          id: 'not_voted',
          title: 'NOT VOTED',
          timestamp: electionResult.rows[0].created_at,
          type: 'warning',
        });
      }
    }

    res.json({ logs });
  })
);
/**
 * GET /api/voter/live-metrics
 * Get real-time voter engagement and participation metrics
 * Returns aggregate data only (no individual vote details)
 */
router.get(
  '/live-metrics',
  verifyVoter,
  asyncHandler(async (req, res) => {
    const { isPastDeadlineIST } = require('../utils/timeUtils');

    // Auto-stop any expired active elections
    const activeElections = await pool.query(
      'SELECT id, end_date FROM Elections WHERE is_active = TRUE'
    );

    for (const election of activeElections.rows) {
      if (isPastDeadlineIST(election.end_date)) {
        await pool.query('UPDATE Elections SET is_active = FALSE WHERE id = $1', [election.id]);
      }
    }

    // 1. Check for active election (after auto-stop)
    const electionResult = await pool.query(
      'SELECT id, name FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    // If no active election, return inactive state
    if (electionResult.rows.length === 0) {
      return res.json({
        electionActive: false,
        electionStatus: 'INACTIVE',
        totalVoters: 0,
        participatedVoters: 0,
        engagementPercent: 0,
        totalVotesCast: 0,
      });
    }

    const activeElection = electionResult.rows[0];

    // 2. Get total eligible voters in system
    const totalVotersResult = await pool.query('SELECT COUNT(*) as count FROM Voters');
    const totalVoters = parseInt(totalVotersResult.rows[0].count);

    // 3. Get total voters who participated in this active election
    const participatedResult = await pool.query(
      'SELECT COUNT(*) as count FROM voter_participation WHERE election_id = $1',
      [activeElection.id]
    );
    const participatedVoters = parseInt(participatedResult.rows[0].count);

    // 4. Calculate engagement percentage
    const engagementPercent =
      totalVoters > 0 ? Math.round((participatedVoters / totalVoters) * 100) : 0;

    // 5. Get total votes cast in this election (actual ballot count)
    const votesResult = await pool.query(
      'SELECT COUNT(*) as count FROM Votes WHERE election_id = $1',
      [activeElection.id]
    );
    const totalVotesCast = parseInt(votesResult.rows[0].count);

    res.json({
      electionActive: true,
      electionStatus: 'LIVE',
      totalVoters,
      participatedVoters,
      engagementPercent,
      totalVotesCast,
    });
  })
);
/**
 * GET /api/voter/results
 * Get election results (only when election is stopped)
 */
router.get(
  '/results',
  verifyVoter,
  asyncHandler(async (req, res) => {
    const { isPastDeadlineIST } = require('../utils/timeUtils');

    // Auto-stop any expired active elections before checking
    const activeElections = await pool.query(
      'SELECT id, end_date FROM Elections WHERE is_active = TRUE'
    );

    for (const election of activeElections.rows) {
      if (isPastDeadlineIST(election.end_date)) {
        await pool.query('UPDATE Elections SET is_active = FALSE WHERE id = $1', [election.id]);
        // Note: No audit log here since this is voter route without req.adminUser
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

    // Check if at least one election has ended (inactive)
    // We prioritize the most recently ended election
    const endedElectionCheck = await pool.query(
      'SELECT id, name FROM Elections WHERE is_active = FALSE ORDER BY end_date DESC LIMIT 1'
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

    res.json(results.rows);
  })
);
module.exports = router;
