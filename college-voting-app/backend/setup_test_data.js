/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Test Data Setup Script
 * =====================================================
 * ⚠️  WARNING: DEVELOPMENT/TESTING ONLY ⚠️
 * 
 * This script is STRICTLY for development and testing
 * purposes only. It should NEVER be executed in a
 * production environment as it:
 * 
 * - Deletes all existing voting data
 * - Creates test voters with weak credentials
 * - Bypasses normal security validations
 * - Could compromise election integrity
 * 
 * PRODUCTION DEPLOYMENT CHECKLIST:
 * ✓ Ensure this script is excluded from production builds
 * ✓ Remove or restrict execute permissions in production
 * ✓ Verify NODE_ENV is set to 'production'
 * =====================================================
 */

const pool = require('./config/db');
const bcrypt = require('bcrypt');

async function setupTestData() {
    // Prevent accidental execution in production
    if (process.env.NODE_ENV === 'production') {
        console.error('\n' + '='.repeat(60));
        console.error('🚨 CRITICAL ERROR - PRODUCTION ENVIRONMENT DETECTED');
        console.error('='.repeat(60));
        console.error('This test data script cannot run in production.');
        console.error('Execution aborted to protect data integrity.');
        console.error('='.repeat(60) + '\n');
        process.exit(1);
    }

    try {
        console.log('\n' + '⚠'.repeat(30));
        console.log('⚠️  DEVELOPMENT TEST DATA SETUP');
        console.log('⚠'.repeat(30));
        console.log('This will DELETE all existing voting data!\n');

        console.log('--- Cleaning up old test data ---');
        await pool.query('DELETE FROM Votes');
        await pool.query('DELETE FROM Candidates');
        await pool.query('DELETE FROM Positions');
        await pool.query('DELETE FROM Elections');
        await pool.query('DELETE FROM Voters');

        console.log('--- Creating test Voter ---');
        const rawPassword = process.env.TEST_VOTER_PASSWORD || require('crypto').randomBytes(8).toString('hex');
        const voterPassword = await bcrypt.hash(rawPassword, 12);

        // Security: Password logging removed to prevent exposure in logs
        // If you need the password for testing, check TEST_VOTER_PASSWORD in .env
        console.log('ℹ️  Test voter created. Check TEST_VOTER_PASSWORD in .env or use generated password.');

        await pool.query(
            'INSERT INTO Voters (registration_number, password_hash, status) VALUES ($1, $2, $3)',
            ['1234567890', voterPassword, 'Not_Voted']
        );

        console.log('--- Creating active Election ---');
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 1); // Ends tomorrow
        const electionRes = await pool.query(
            'INSERT INTO Elections (name, start_date, end_date, is_active) VALUES ($1, $2, $3, $4) RETURNING id',
            ['General Election 2025', startDate, endDate, true]
        );
        const electionId = electionRes.rows[0].id;

        console.log('--- Creating Position ---');
        const positionRes = await pool.query(
            'INSERT INTO Positions (title, max_votes_allowed, display_order) VALUES ($1, $2, $3) RETURNING id',
            ['President', 1, 1]
        );
        const positionId = positionRes.rows[0].id;

        console.log('--- Creating Candidates ---');
        await pool.query(
            'INSERT INTO Candidates (name, bio, position_id, election_id) VALUES ($1, $2, $3, $4), ($5, $6, $7, $8)',
            ['Alice Johnson', 'A leader for tomorrow', positionId, electionId, 'Bob Smith', 'Integrity and progress', positionId, electionId]
        );

        console.log('Test data created successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error creating test data:', err);
        process.exit(1);
    }
}

setupTestData();
