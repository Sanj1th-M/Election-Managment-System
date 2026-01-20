/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Database Migration Script
 * Purpose: Create voter_participation table
 * =====================================================
 */

const pool = require('./config/db');

async function runMigration() {
    const client = await pool.connect();

    try {
        console.log('Starting migration: Create voter_participation table...');

        await client.query(`
            CREATE TABLE IF NOT EXISTS voter_participation (
                id SERIAL PRIMARY KEY,
                voter_registration_number VARCHAR(10) NOT NULL,
                election_id INTEGER NOT NULL REFERENCES elections(id) ON DELETE CASCADE,
                voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(voter_registration_number, election_id)
            );
        `);

        console.log('✓ Table voter_participation created');

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_voter_participation_lookup 
            ON voter_participation(voter_registration_number, election_id);
        `);

        console.log('✓ Index idx_voter_participation_lookup created');

        console.log('Migration completed successfully!');
        process.exit(0);

    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    } finally {
        client.release();
    }
}

runMigration();
