/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Database Migration Runner
 * Run this file to apply validation constraints
 * =====================================================
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
    user: process.env.PGUSER,
    host: process.env.PGHOST,
    database: process.env.PGDATABASE,
    password: process.env.PGPASSWORD,
    port: process.env.PGPORT || 5432
});

async function runMigration() {
    const migrationFile = path.join(__dirname, '002_add_validation_constraints.sql');

    try {
        console.log('📋 Reading migration file...');
        const sql = fs.readFileSync(migrationFile, 'utf8');

        console.log('🔄 Applying database constraints...');
        await pool.query(sql);

        console.log('✅ Migration completed successfully!');
        console.log('🔒 Database-level validation constraints are now active.');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        if (error.message.includes('already exists') || error.message.includes('duplicate')) {
            console.log('ℹ️  Constraints may already be applied. This is safe to ignore.');
        }
        process.exit(1);
    } finally {
        await pool.end();
    }
}

runMigration();
