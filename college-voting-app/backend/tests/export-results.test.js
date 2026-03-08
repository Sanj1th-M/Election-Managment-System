/**
 * =====================================================
 * Security Test Suite — Export Results Endpoint
 * Tests auth guard, audit logging, and data shape
 * =====================================================
 */

 

const request = require('supertest');
const pool = require('../config/db');
const app = require('../server');

describe('GET /api/Admin@MRPC/export-results', () => {
    let adminCookie;
    let electionId;
    let posId;
    let candId;

    // ── Setup: create a finished election with one candidate ──
    beforeAll(async () => {
        const elec = await pool.query(
            `INSERT INTO Elections (name, start_date, end_date, is_active)
       VALUES ($1, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day', FALSE)
       RETURNING id`,
            ['Export Test Election']
        );
        electionId = elec.rows[0].id;

        const pos = await pool.query(
            `INSERT INTO Positions (title, display_order) VALUES ($1, $2) RETURNING id`,
            ['Test Chairman Export', 99]
        );
        posId = pos.rows[0].id;

        const cand = await pool.query(
            `INSERT INTO Candidates (name, position_id, election_id, photo_url)
       VALUES ($1, $2, $3, $4) RETURNING id`,
            ['Export Candidate A', posId, electionId, null]
        );
        candId = cand.rows[0].id;

        // Login as admin to get session cookie
        const loginRes = await request(app)
            .post('/api/Admin@MRPC/login')
            .send({
                username: process.env.TEST_ADMIN_USER || 'admin',
                password: process.env.TEST_ADMIN_PASS || 'admin123',
            });

        adminCookie = loginRes.headers['set-cookie'];
    });

    // ── Teardown ──────────────────────────────────────────────
    afterAll(async () => {
        await pool.query('DELETE FROM Candidates WHERE id = $1', [candId]);
        await pool.query('DELETE FROM Positions  WHERE id = $1', [posId]);
        await pool.query('DELETE FROM Elections  WHERE id = $1', [electionId]);
        await pool.end();
    });

    // ── Test 1: Unauthenticated access must be blocked ───────
    test('Should return 401 when called without a session cookie', async () => {
        const res = await request(app)
            .get('/api/Admin@MRPC/export-results');

        expect(res.status).toBe(401);
    });

    // ── Test 2: Authenticated request returns correct shape ───
    test('Should return 200 with metadata + results when authenticated', async () => {
        if (!adminCookie) {
            console.warn('Skipping: admin login did not succeed (check TEST_ADMIN_USER/PASS env vars)');
            return;
        }

        const res = await request(app)
            .get('/api/Admin@MRPC/export-results')
            .set('Cookie', adminCookie);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('metadata');
        expect(res.body).toHaveProperty('results');
        expect(res.body.metadata).toHaveProperty('adminId');
        expect(res.body.metadata).toHaveProperty('exportedAt');
        expect(Array.isArray(res.body.results)).toBe(true);

        if (res.body.results.length > 0) {
            const row = res.body.results[0];
            expect(row).toHaveProperty('position_title');
            expect(row).toHaveProperty('candidate_name');
            expect(row).toHaveProperty('vote_count');
            expect(row).toHaveProperty('percentage');
        }
    });

    // ── Test 3: Audit log entry must exist after export ───────
    test('Should write an audit log entry for the export action', async () => {
        if (!adminCookie) return;

        await request(app)
            .get('/api/Admin@MRPC/export-results')
            .set('Cookie', adminCookie);

        const auditRes = await pool.query(
            `SELECT * FROM Audit_Logs
       WHERE action LIKE '%Exported election results PDF%'
       ORDER BY timestamp DESC LIMIT 1`
        );

        expect(auditRes.rows.length).toBeGreaterThan(0);
        expect(auditRes.rows[0].action).toContain('Exported election results PDF');
    });

    // ── Test 4: Rate limiter header must be present ───────────
    test('Should include RateLimit headers in response', async () => {
        if (!adminCookie) return;

        const res = await request(app)
            .get('/api/Admin@MRPC/export-results')
            .set('Cookie', adminCookie);

        expect(res.headers).toHaveProperty('ratelimit-limit');
    });
});
