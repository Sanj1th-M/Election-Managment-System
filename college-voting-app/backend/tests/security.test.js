/**
 * =====================================================
 * Security Test Suite - Multi-Position Voting
 * Tests for race conditions and security vulnerabilities
 * =====================================================
 */

const request = require('supertest');
const pool = require('../config/db');

// Mock the server
const app = require('../server');

describe('Security Tests - Vote Submission', () => {
    let voterCookie;
    let electionId;

    beforeAll(async () => {
        // Setup: Create test election and voter
        const election = await pool.query(
            'INSERT INTO Elections (name, start_date, end_date, is_active) VALUES ($1, NOW(), NOW() + INTERVAL \'1 day\', TRUE) RETURNING id',
            ['Security Test Election']
        );
        electionId = election.rows[0].id;

        // Create test positions and candidates
        const pos1 = await pool.query(
            'INSERT INTO Positions (title, description) VALUES ($1, $2) RETURNING id',
            ['Test Chairman', 'Test position 1']
        );
        const pos2 = await pool.query(
            'INSERT INTO Positions (title, description) VALUES ($1, $2) RETURNING id',
            ['Test Vice Chairman', 'Test position 2']
        );

        await pool.query(
            'INSERT INTO Candidates (name, position_id, election_id, photo_url) VALUES ($1, $2, $3, $4)',
            ['Candidate A', pos1.rows[0].id, electionId, 'test.jpg']
        );
        await pool.query(
            'INSERT INTO Candidates (name, position_id, election_id, photo_url) VALUES ($1, $2, $3, $4)',
            ['Candidate B', pos2.rows[0].id, electionId, 'test.jpg']
        );

        // Create test voter
        const hashedPassword = await require('bcrypt').hash('password123', 10);
        await pool.query(
            'INSERT INTO Voters (registration_number, password, name) VALUES ($1, $2, $3)',
            ['TEST001', hashedPassword, 'Test Voter']
        );

        // Login to get session cookie
        const loginRes = await request(app)
            .post('/api/voter/login')
            .send({ registration_number: 'TEST001', password: 'password123' });

        voterCookie = loginRes.headers['set-cookie'];
    });

    afterAll(async () => {
        // Cleanup
        await pool.query('DELETE FROM Votes WHERE election_id = $1', [electionId]);
        await pool.query('DELETE FROM voter_participation WHERE election_id = $1', [electionId]);
        await pool.query('DELETE FROM Candidates WHERE election_id = $1', [electionId]);
        await pool.query('DELETE FROM Elections WHERE id = $1', [electionId]);
        await pool.query('DELETE FROM Voters WHERE registration_number = $1', ['TEST001']);
        await pool.end();
    });

    describe('Input Validation', () => {
        test('Should reject non-integer position_id', async () => {
            const res = await request(app)
                .post('/api/voter/vote')
                .set('Cookie', voterCookie)
                .send({
                    votes: [
                        { position_id: 'invalid', candidate_id: 1 }
                    ]
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('Invalid vote format');
        });

        test('Should reject negative IDs', async () => {
            const res = await request(app)
                .post('/api/voter/vote')
                .set('Cookie', voterCookie)
                .send({
                    votes: [
                        { position_id: -1, candidate_id: 1 }
                    ]
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('positive integers');
        });

        test('Should reject zero IDs', async () => {
            const res = await request(app)
                .post('/api/voter/vote')
                .set('Cookie', voterCookie)
                .send({
                    votes: [
                        { position_id: 0, candidate_id: 1 }
                    ]
                });

            expect(res.status).toBe(400);
        });

        test('Should reject SQL injection attempts', async () => {
            const res = await request(app)
                .post('/api/voter/vote')
                .set('Cookie', voterCookie)
                .send({
                    votes: [
                        { position_id: \"1'; DROP TABLE Votes;--\", candidate_id: 1 }
          ]
                });

            expect(res.status).toBe(400);
        });
    });

    describe('Race Condition Prevention', () => {
        test('Should prevent double voting via concurrent requests', async () => {
            // Attempt to vote twice simultaneously
            const votePayload = {
                votes: [
                    { position_id: 1, candidate_id: 1 },
                    { position_id: 2, candidate_id: 2 }
                ]
            };

            const [req1, req2] = await Promise.allSettled([
                request(app).post('/api/voter/vote').set('Cookie', voterCookie).send(votePayload),
                request(app).post('/api/voter/vote').set('Cookie', voterCookie).send(votePayload)
            ]);

            // One should succeed, one should fail
            const successes = [req1, req2].filter(r => r.status === 'fulfilled' && r.value.status === 200);
            const failures = [req1, req2].filter(r => r.status === 'fulfilled' && r.value.status !== 200);

            expect(successes.length).toBe(1);
            expect(failures.length).toBe(1);

            // Check database - should only have 2 votes (one per position)
            const voteCount = await pool.query(
                'SELECT COUNT(*) FROM Votes WHERE election_id = $1',
                [electionId]
            );
            expect(parseInt(voteCount.rows[0].count)).toBe(2);
        });
    });

    describe('Position Validation', () => {
        test('Should reject votes for non-existent positions', async () => {
            const res = await request(app)
                .post('/api/voter/vote')
                .set('Cookie', voterCookie)
                .send({
                    votes: [
                        { position_id: 99999, candidate_id: 1 }
                    ]
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('Invalid position');
        });

        test('Should reject duplicate position votes', async () => {
            const res = await request(app)
                .post('/api/voter/vote')
                .set('Cookie', voterCookie)
                .send({
                    votes: [
                        { position_id: 1, candidate_id: 1 },
                        { position_id: 1, candidate_id: 2 } // Same position twice
                    ]
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('same position multiple times');
        });
    });
});
