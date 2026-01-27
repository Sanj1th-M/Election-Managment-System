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
const { loginLimiter, passwordResetLimiter } = require('../middleware/rateLimit');
const { asyncHandler } = require('../middleware/errorHandler');
<<<<<<< HEAD
const { isPastDeadlineIST } = require('../utils/timeUtils');
=======
const { getISTTime, isPastDeadlineIST } = require('../utils/timeUtils');
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * POST /api/voter/login
 * Voter login (rate-limited)
 */
<<<<<<< HEAD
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

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
=======
router.post('/login', loginLimiter, asyncHandler(async (req, res) => {
    const { registration_number, password } = req.body;

    if (!registration_number || !password) {
        return res.status(400).json({
            error: 'Registration number and password are required'
        });
    }

    // Fetch voter
    const result = await pool.query(
        'SELECT * FROM Voters WHERE registration_number = $1',
        [registration_number]
    );

    if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    const voter = result.rows[0];

    // Verify password
    const isValid = await bcrypt.compare(password, voter.password_hash);

    if (!isValid) {
<<<<<<< HEAD
      return res.status(401).json({ error: 'Invalid credentials' });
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
  })
);
=======
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Set session
    req.session.voter = {
        registration_number: voter.registration_number,
        status: voter.status
    };

    res.json({
        message: 'Login successful',
        voter: {
            registration_number: voter.registration_number,
            status: voter.status,
            name: voter.name // Include name
        }
    });
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * POST /api/voter/logout
 * Voter logout
 */
<<<<<<< HEAD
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
=======
router.post('/logout', verifyVoter, asyncHandler(async (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Logout failed' });
        }
        res.json({ message: 'Logout successful' });
    });
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * PUT /api/voter/profile
 * Update voter profile (name only, requires re-authentication)
 */
<<<<<<< HEAD
router.put(
  '/profile',
  verifyVoter,
  asyncHandler(async (req, res) => {
=======
router.put('/profile', verifyVoter, asyncHandler(async (req, res) => {
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    const { name, password } = req.body;
    const registration_number = req.voterRegNumber;

    if (!name || name.trim().length === 0) {
<<<<<<< HEAD
      return res.status(400).json({ error: 'Name is required' });
    }

    if (!password) {
      return res.status(400).json({ error: 'Password is required to verify identity' });
=======
        return res.status(400).json({ error: 'Name is required' });
    }

    if (!password) {
        return res.status(400).json({ error: 'Password is required to verify identity' });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    // Input Validation (Allow letters, spaces, dots; 3-50 chars)
    const nameRegex = /^[a-zA-Z\s.]{3,50}$/;
    if (!nameRegex.test(name.trim())) {
<<<<<<< HEAD
      return res.status(400).json({
        error: 'Name must be 3-50 characters and contain only letters, spaces, and dots.',
      });
=======
        return res.status(400).json({ error: 'Name must be 3-50 characters and contain only letters, spaces, and dots.' });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    // 1. Fetch current voter hash
    const result = await pool.query(
<<<<<<< HEAD
      'SELECT password_hash FROM Voters WHERE registration_number = $1',
      [registration_number]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Voter not found' });
=======
        'SELECT password_hash FROM Voters WHERE registration_number = $1',
        [registration_number]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Voter not found' });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    const currentHash = result.rows[0].password_hash;

    // 2. Verify current password
    const isMatch = await bcrypt.compare(password, currentHash);
    if (!isMatch) {
<<<<<<< HEAD
      return res.status(401).json({ error: 'Incorrect password' });
    }

    await pool.query('UPDATE Voters SET name = $1 WHERE registration_number = $2', [
      name.trim(),
      registration_number,
    ]);

    res.json({ message: 'Profile updated successfully', name: name.trim() });
  })
);
=======
        return res.status(401).json({ error: 'Incorrect password' });
    }

    await pool.query(
        'UPDATE Voters SET name = $1 WHERE registration_number = $2',
        [name.trim(), registration_number]
    );

    res.json({ message: 'Profile updated successfully', name: name.trim() });
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * POST /api/voter/reset-password
 * Secure password reset for logged-in voters
 */
<<<<<<< HEAD
router.post(
  '/reset-password',
  verifyVoter,
  passwordResetLimiter,
  asyncHandler(async (req, res) => {
=======
router.post('/reset-password', verifyVoter, passwordResetLimiter, asyncHandler(async (req, res) => {
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    const { currentPassword, newPassword } = req.body;
    const registration_number = req.voterRegNumber;

    if (!currentPassword || !newPassword) {
<<<<<<< HEAD
      return res.status(400).json({ error: 'All fields are required' });
=======
        return res.status(400).json({ error: 'All fields are required' });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    // 1. Fetch current voter hash
    const result = await pool.query(
<<<<<<< HEAD
      'SELECT password_hash FROM Voters WHERE registration_number = $1',
      [registration_number]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Voter not found' });
=======
        'SELECT password_hash FROM Voters WHERE registration_number = $1',
        [registration_number]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Voter not found' });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    const currentHash = result.rows[0].password_hash;

    // 2. Verify current password
    const isMatch = await bcrypt.compare(currentPassword, currentHash);
    if (!isMatch) {
<<<<<<< HEAD
      return res.status(401).json({ error: 'Incorrect current password' });
    }

    if (currentPassword === newPassword) {
      return res
        .status(400)
        .json({ error: 'New password cannot be the same as the current password' });
=======
        return res.status(401).json({ error: 'Incorrect current password' });
    }

    if (currentPassword === newPassword) {
        return res.status(400).json({ error: 'New password cannot be the same as the current password' });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    // 3. Validate new password strength
    const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!pwdRegex.test(newPassword)) {
<<<<<<< HEAD
      return res.status(400).json({
        error:
          'Password must be at least 8 characters long and include an uppercase letter, a number, and a special character.',
      });
=======
        return res.status(400).json({
            error: 'Password must be at least 8 characters long and include an uppercase letter, a number, and a special character.'
        });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    // 4. Hash new password
    const newHash = await bcrypt.hash(newPassword, 12);

<<<<<<< HEAD
    // 5. Update password AND last_password_change in database
    await pool.query(
      'UPDATE Voters SET password_hash = $1, last_password_change = CURRENT_TIMESTAMP WHERE registration_number = $2',
      [newHash, registration_number]
=======
    // 5. Update password in database
    await pool.query(
        'UPDATE Voters SET password_hash = $1 WHERE registration_number = $2',
        [newHash, registration_number]
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    );

    // 6. Kill other sessions (by regenerating current session or destroying it?)
    // Requirement says "invalidate all other active sessions".
    // Since we use express-session with default store (memory or file?), simpler way is to just destroy CURRENT session to force re-login.
    // If we wanted to kill ALL sessions, we would need a session store that supports querying by user ID, which we might not have set up.
    // Standard practice for simple auth: logout user after password change.
<<<<<<< HEAD
    req.session.destroy(err => {
      if (err) {
        console.error('Session destruction error:', err);
      }
      res.json({ message: 'Password updated successfully. Please log in with your new password.' });
    });
  })
);
=======
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destruction error:', err);
        }
        res.json({ message: 'Password updated successfully. Please log in with your new password.' });
    });
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * GET /api/voter/ballot
 * Get ballot for active election
 */
<<<<<<< HEAD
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
=======
router.get('/ballot', verifyVoter, asyncHandler(async (req, res) => {
    // Get active election
    const electionResult = await pool.query(
        'SELECT * FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    if (electionResult.rows.length === 0) {
        return res.status(404).json({
            error: 'No active election found'
        });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    const election = electionResult.rows[0];

    // Check if election has ended (using IST)
    if (isPastDeadlineIST(election.end_date)) {
<<<<<<< HEAD
      return res.status(403).json({
        error: 'This election has ended',
      });
    }

    // Get positions and candidates
    const ballot = await pool.query(
      `
=======
        return res.status(403).json({
            error: 'This election has ended'
        });
    }

    // Get positions and candidates
    const ballot = await pool.query(`
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
        SELECT 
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
        LEFT JOIN Candidates c ON c.position_id = p.id AND c.election_id = $1
        GROUP BY p.id, p.title, p.max_votes_allowed, p.display_order
        ORDER BY p.display_order
<<<<<<< HEAD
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
=======
    `, [election.id]);

    res.json({
        election: {
            id: election.id,
            name: election.name,
            end_date: election.end_date
        },
        ballot: ballot.rows
    });
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * POST /api/voter/vote
 * Submit vote (transaction-based for integrity)
 */
<<<<<<< HEAD
router.post(
  '/vote',
  verifyVoter,
  asyncHandler(async (req, res) => {
=======
router.post('/vote', verifyVoter, asyncHandler(async (req, res) => {
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    const { votes } = req.body; // Array of { position_id, candidate_id }
    const voterRegNumber = req.voterRegNumber;

    // Debug log to verify payload structure
    console.log('[VOTE SUBMISSION] Received Vote Payload:', JSON.stringify(req.body, null, 2));
    console.log('[VOTE SUBMISSION] Voter:', voterRegNumber);

    if (!votes || !Array.isArray(votes) || votes.length === 0) {
<<<<<<< HEAD
      return res.status(400).json({
        error: 'Invalid vote data',
      });
=======
        return res.status(400).json({
            error: 'Invalid vote data'
        });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    // BEGIN TRANSACTION
    const client = await pool.connect();

    try {
<<<<<<< HEAD
      await client.query('BEGIN');

      // 1. Check voter status and lock row
      const voterResult = await client.query(
        'SELECT status FROM Voters WHERE registration_number = $1 FOR UPDATE',
        [voterRegNumber]
      );

      if (voterResult.rows.length === 0) {
        throw new Error('Voter not found');
      }

      const voterStatus = voterResult.rows[0].status;

      // 2. Get active election
      const electionResult = await client.query(
        'SELECT * FROM Elections WHERE is_active = TRUE LIMIT 1'
      );

      if (electionResult.rows.length === 0) {
        throw new Error('No active election');
      }

      const election = electionResult.rows[0];

      // 3. Double-vote prevention (Relational check)
      const participationResult = await client.query(
        'SELECT id FROM voter_participation WHERE voter_registration_number = $1 AND election_id = $2',
        [voterRegNumber, election.id]
      );

      if (participationResult.rows.length > 0) {
        console.log(
          `[DEBUG] Blocked vote for voter ${voterRegNumber} - already voted in election ${election.id}`
        );
        throw new Error(
          `INTERNAL_STATUS_ERROR: You have already participated in this election (${election.id})`
        );
      }

      // Also prevent parallel submission using the locked status
      if (voterStatus === 'Processing') {
        throw new Error('Vote is currently being processed');
      }

      // 4. Check election time constraint (using IST)
      if (isPastDeadlineIST(election.end_date)) {
        throw new Error('Election has ended');
      }

      // 4. Update voter status to Processing
      await client.query('UPDATE Voters SET status = $1 WHERE registration_number = $2', [
        'Processing',
        voterRegNumber,
      ]);

      // 5. Insert votes (ANONYMOUS - no voter_id)
      for (const vote of votes) {
        const { position_id, candidate_id } = vote;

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

      // 6. Record voter participation (without linking to specific votes)
      await client.query(
        'INSERT INTO voter_participation (voter_registration_number, election_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [voterRegNumber, election.id]
      );

      // 7. Update voter status to Confirmed (legacy field, kept for compatibility)
      await client.query('UPDATE Voters SET status = $1 WHERE registration_number = $2', [
        'Confirmed',
        voterRegNumber,
      ]);

      // COMMIT TRANSACTION
      await client.query('COMMIT');

      // Destroy session (auto-logout after vote)
      req.session.destroy();

      res.json({
        message: 'Vote submitted successfully',
        voted: true,
      });
    } catch (error) {
      // ROLLBACK on error
      await client.query('ROLLBACK');

      // Update voter status to Failed if it was Processing
      try {
        await client.query(
          'UPDATE Voters SET status = $1 WHERE registration_number = $2 AND status = $3',
          ['Failed', voterRegNumber, 'Processing']
        );
      } catch (updateError) {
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
=======
        await client.query('BEGIN');

        // 1. Check voter status and lock row
        const voterResult = await client.query(
            'SELECT status FROM Voters WHERE registration_number = $1 FOR UPDATE',
            [voterRegNumber]
        );

        if (voterResult.rows.length === 0) {
            throw new Error('Voter not found');
        }

        const voterStatus = voterResult.rows[0].status;

        // 2. Get active election
        const electionResult = await client.query(
            'SELECT * FROM Elections WHERE is_active = TRUE LIMIT 1'
        );

        if (electionResult.rows.length === 0) {
            throw new Error('No active election');
        }

        const election = electionResult.rows[0];

        // 3. Double-vote prevention (Relational check)
        const participationResult = await client.query(
            'SELECT id FROM voter_participation WHERE voter_registration_number = $1 AND election_id = $2',
            [voterRegNumber, election.id]
        );

        if (participationResult.rows.length > 0) {
            console.log(`[DEBUG] Blocked vote for voter ${voterRegNumber} - already voted in election ${election.id}`);
            throw new Error(`INTERNAL_STATUS_ERROR: You have already participated in this election (${election.id})`);
        }

        // Also prevent parallel submission using the locked status
        if (voterStatus === 'Processing') {
            throw new Error('Vote is currently being processed');
        }

        // 4. Check election time constraint (using IST)
        if (isPastDeadlineIST(election.end_date)) {
            throw new Error('Election has ended');
        }

        // 4. Update voter status to Processing
        await client.query(
            'UPDATE Voters SET status = $1 WHERE registration_number = $2',
            ['Processing', voterRegNumber]
        );

        // 5. Insert votes (ANONYMOUS - no voter_id)
        for (const vote of votes) {
            const { position_id, candidate_id } = vote;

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

        // 6. Record voter participation (without linking to specific votes)
        await client.query(
            'INSERT INTO voter_participation (voter_registration_number, election_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [voterRegNumber, election.id]
        );

        // 7. Update voter status to Confirmed (legacy field, kept for compatibility)
        await client.query(
            'UPDATE Voters SET status = $1 WHERE registration_number = $2',
            ['Confirmed', voterRegNumber]
        );

        // COMMIT TRANSACTION
        await client.query('COMMIT');

        // Destroy session (auto-logout after vote)
        req.session.destroy();

        res.json({
            message: 'Vote submitted successfully',
            voted: true
        });

    } catch (error) {
        // ROLLBACK on error
        await client.query('ROLLBACK');

        // Update voter status to Failed if it was Processing
        try {
            await client.query(
                'UPDATE Voters SET status = $1 WHERE registration_number = $2 AND status = $3',
                ['Failed', voterRegNumber, 'Processing']
            );
        } catch (updateError) {
            // Ignore update errors during rollback
        }

        // Send error to client
        res.status(400).json({
            error: error.message || 'Vote submission failed'
        });

    } finally {
        // Release client back to pool
        client.release();
    }
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * GET /api/voter/status
 * Check voter status (relational/dynamic approach)
 * Returns whether there's an active election and if the voter has participated
 */
<<<<<<< HEAD
router.get(
  '/status',
  verifyVoter,
  asyncHandler(async (req, res) => {
    // Fetch name and registration_number
    const voterResult = await pool.query(
      'SELECT name, registration_number FROM Voters WHERE registration_number = $1',
      [req.voterRegNumber]
    );
=======
router.get('/status', verifyVoter, asyncHandler(async (req, res) => {
    // Fetch name and registration_number
    const voterResult = await pool.query('SELECT name, registration_number FROM Voters WHERE registration_number = $1', [req.voterRegNumber]);
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    const voterName = voterResult.rows[0]?.name;
    const voterRegNumber = voterResult.rows[0]?.registration_number;

    // Step A: Query for active election
    const electionResult = await pool.query(
<<<<<<< HEAD
      'SELECT id, name, end_date FROM Elections WHERE is_active = TRUE LIMIT 1'
=======
        'SELECT id, name, end_date FROM Elections WHERE is_active = TRUE LIMIT 1'
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    );

    // Step B: If no active election, return inactive state
    if (electionResult.rows.length === 0) {
<<<<<<< HEAD
      return res.json({
        hasVoted: false,
        electionActive: false,
        electionName: null,
        name: voterName,
        registration_number: voterRegNumber,
      });
=======
        return res.json({
            hasVoted: false,
            electionActive: false,
            electionName: null,
            name: voterName,
            registration_number: voterRegNumber
        });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    const activeElection = electionResult.rows[0];

    // Step C: Check if voter has participated in this active election
    const participationResult = await pool.query(
<<<<<<< HEAD
      'SELECT id FROM voter_participation WHERE voter_registration_number = $1 AND election_id = $2',
      [req.voterRegNumber, activeElection.id]
=======
        'SELECT id FROM voter_participation WHERE voter_registration_number = $1 AND election_id = $2',
        [req.voterRegNumber, activeElection.id]
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    );

    // Step D: Return status based on participation record
    const hasVoted = participationResult.rows.length > 0;

    res.json({
<<<<<<< HEAD
      hasVoted: hasVoted,
      electionActive: true,
      electionName: activeElection.name,
      electionEndDate: activeElection.end_date,
      name: voterName,
      registration_number: voterRegNumber,
    });
  })
);
=======
        hasVoted: hasVoted,
        electionActive: true,
        electionName: activeElection.name,
        electionEndDate: activeElection.end_date,
        name: voterName,
        registration_number: voterRegNumber
    });
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * GET /api/voter/candidates
 * Get list of candidates for active election
 */
<<<<<<< HEAD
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
=======
router.get('/candidates', verifyVoter, asyncHandler(async (req, res) => {
    // Get active election
    const electionResult = await pool.query(
        'SELECT id, name, end_date FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    if (electionResult.rows.length === 0) {
        return res.status(404).json({
            error: 'No active election found'
        });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    const election = electionResult.rows[0];

    // Check if election has ended (using IST)
    if (isPastDeadlineIST(election.end_date)) {
<<<<<<< HEAD
      return res.status(403).json({
        error: 'This election has ended',
      });
    }

    // Get candidates with their positions
    const candidatesResult = await pool.query(
      `
=======
        return res.status(403).json({
            error: 'This election has ended'
        });
    }

    // Get candidates with their positions
    const candidatesResult = await pool.query(`
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
        SELECT 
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
<<<<<<< HEAD
    `,
      [election.id]
    );

    res.json(candidatesResult.rows);
  })
);
=======
    `, [election.id]);

    res.json(candidatesResult.rows);
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * GET /api/voter/live-logs
 * Get conditional live logs based on current voter session and election state
 */
<<<<<<< HEAD
router.get(
  '/live-logs',
  verifyVoter,
  asyncHandler(async (req, res) => {
=======
router.get('/live-logs', verifyVoter, asyncHandler(async (req, res) => {
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    const logs = [];

    // 1. Check for active election
    const electionResult = await pool.query(
<<<<<<< HEAD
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
=======
        'SELECT id, name, created_at FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    if (electionResult.rows.length > 0) {
        const election = electionResult.rows[0];

        // Add election live status
        logs.push({
            id: 'election_live',
            title: 'ELECTION LIVE',
            timestamp: election.created_at,
            type: 'active'
        });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    // 2. Check if voter has voted (participation log)
    if (electionResult.rows.length > 0) {
<<<<<<< HEAD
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
      }
    }

    res.json({ logs });
  })
);
=======
        const participationResult = await pool.query(
            'SELECT voted_at FROM voter_participation WHERE voter_registration_number = $1 AND election_id = $2',
            [req.voterRegNumber, electionResult.rows[0].id]
        );

        if (participationResult.rows.length > 0) {
            logs.push({
                id: 'vote_confirmed',
                title: 'VOTE CONFIRMED',
                timestamp: participationResult.rows[0].voted_at,
                type: 'success'
            });
        }
    }

    res.json({ logs });
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * GET /api/voter/live-metrics
 * Get real-time voter engagement and participation metrics
 * Returns aggregate data only (no individual vote details)
 */
<<<<<<< HEAD
router.get(
  '/live-metrics',
  verifyVoter,
  asyncHandler(async (req, res) => {
    // 1. Check for active election
    const electionResult = await pool.query(
      'SELECT id, name FROM Elections WHERE is_active = TRUE LIMIT 1'
=======
router.get('/live-metrics', verifyVoter, asyncHandler(async (req, res) => {
    // 1. Check for active election
    const electionResult = await pool.query(
        'SELECT id, name FROM Elections WHERE is_active = TRUE LIMIT 1'
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    );

    // If no active election, return inactive state
    if (electionResult.rows.length === 0) {
<<<<<<< HEAD
      return res.json({
        electionActive: false,
        electionStatus: 'INACTIVE',
        totalVoters: 0,
        participatedVoters: 0,
        engagementPercent: 0,
        totalVotesCast: 0,
      });
=======
        return res.json({
            electionActive: false,
            electionStatus: 'INACTIVE',
            totalVoters: 0,
            participatedVoters: 0,
            engagementPercent: 0,
            totalVotesCast: 0
        });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    }

    const activeElection = electionResult.rows[0];

    // 2. Get total eligible voters in system
    const totalVotersResult = await pool.query('SELECT COUNT(*) as count FROM Voters');
    const totalVoters = parseInt(totalVotersResult.rows[0].count);

    // 3. Get total voters who participated in this active election
    const participatedResult = await pool.query(
<<<<<<< HEAD
      'SELECT COUNT(*) as count FROM voter_participation WHERE election_id = $1',
      [activeElection.id]
=======
        'SELECT COUNT(*) as count FROM voter_participation WHERE election_id = $1',
        [activeElection.id]
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    );
    const participatedVoters = parseInt(participatedResult.rows[0].count);

    // 4. Calculate engagement percentage
<<<<<<< HEAD
    const engagementPercent =
      totalVoters > 0 ? Math.round((participatedVoters / totalVoters) * 100) : 0;

    // 5. Get total votes cast in this election (actual ballot count)
    const votesResult = await pool.query(
      'SELECT COUNT(*) as count FROM Votes WHERE election_id = $1',
      [activeElection.id]
=======
    const engagementPercent = totalVoters > 0
        ? Math.round((participatedVoters / totalVoters) * 100)
        : 0;

    // 5. Get total votes cast in this election (actual ballot count)
    const votesResult = await pool.query(
        'SELECT COUNT(*) as count FROM Votes WHERE election_id = $1',
        [activeElection.id]
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
    );
    const totalVotesCast = parseInt(votesResult.rows[0].count);

    res.json({
<<<<<<< HEAD
      electionActive: true,
      electionStatus: 'LIVE',
      totalVoters,
      participatedVoters,
      engagementPercent,
      totalVotesCast,
    });
  })
);
=======
        electionActive: true,
        electionStatus: 'LIVE',
        totalVoters,
        participatedVoters,
        engagementPercent,
        totalVotesCast
    });
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

/**
 * GET /api/voter/results
 * Get election results (only when election is stopped)
 */
<<<<<<< HEAD
router.get(
  '/results',
  verifyVoter,
  asyncHandler(async (req, res) => {
    // Check if there's an active election
    const activeCheck = await pool.query('SELECT id, name FROM Elections WHERE is_active = TRUE');

    if (activeCheck.rows.length > 0) {
      return res.status(403).json({
        error: 'Cannot view results while election is active',
      });
=======
router.get('/results', verifyVoter, asyncHandler(async (req, res) => {
    // Check if there's an active election
    const activeCheck = await pool.query(
        'SELECT id, name FROM Elections WHERE is_active = TRUE'
    );

    if (activeCheck.rows.length > 0) {
        return res.status(403).json({
            error: 'Cannot view results while election is active'
        });
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f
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
<<<<<<< HEAD
  })
);
=======
}));
>>>>>>> 5f20658229e89145ee5da819fa5bb5221188390f

module.exports = router;
