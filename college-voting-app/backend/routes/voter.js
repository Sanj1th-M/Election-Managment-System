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
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { verifyVoter } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimit');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * POST /api/voter/login
 * Voter login (rate-limited)
 */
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
    }

    const voter = result.rows[0];

    // Verify password
    const isValid = await bcrypt.compare(password, voter.password_hash);

    if (!isValid) {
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
            status: voter.status
        }
    });
}));

/**
 * POST /api/voter/logout
 * Voter logout
 */
router.post('/logout', verifyVoter, asyncHandler(async (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Logout failed' });
        }
        res.json({ message: 'Logout successful' });
    });
}));

/**
 * GET /api/voter/ballot
 * Get ballot for active election
 */
router.get('/ballot', verifyVoter, asyncHandler(async (req, res) => {
    // Get active election
    const electionResult = await pool.query(
        'SELECT * FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    if (electionResult.rows.length === 0) {
        return res.status(404).json({
            error: 'No active election found'
        });
    }

    const election = electionResult.rows[0];

    // Check if election has ended
    if (new Date() > new Date(election.end_date)) {
        return res.status(403).json({
            error: 'This election has ended'
        });
    }

    // Get positions and candidates
    const ballot = await pool.query(`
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

/**
 * POST /api/voter/vote
 * Submit vote (transaction-based for integrity)
 */
router.post('/vote', verifyVoter, asyncHandler(async (req, res) => {
    const { votes } = req.body; // Array of { position_id, candidate_id }
    const voterRegNumber = req.voterRegNumber;

    if (!votes || !Array.isArray(votes) || votes.length === 0) {
        return res.status(400).json({
            error: 'Invalid vote data'
        });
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

        // 4. Check election time constraint
        if (new Date() > new Date(election.end_date)) {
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

/**
 * GET /api/voter/status
 * Check voter status (relational/dynamic approach)
 * Returns whether there's an active election and if the voter has participated
 */
router.get('/status', verifyVoter, asyncHandler(async (req, res) => {
    // Step A: Query for active election
    const electionResult = await pool.query(
        'SELECT id, name, end_date FROM Elections WHERE is_active = TRUE LIMIT 1'
    );

    // Step B: If no active election, return inactive state
    if (electionResult.rows.length === 0) {
        return res.json({
            hasVoted: false,
            electionActive: false,
            electionName: null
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
        electionEndDate: activeElection.end_date
    });
}));

module.exports = router;
