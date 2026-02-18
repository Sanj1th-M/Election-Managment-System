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
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'college_voting',
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432
});

async function runMigration() {
    // 1. Path to Initial Schema (in project root /database)
    const schemaFile = path.join(__dirname, '../../database/001_initial_schema.sql');

    // 2. Path to Constraints (in current directory)
    const constraintsFile = path.join(__dirname, '002_add_validation_constraints.sql');

    const client = await pool.connect();

    try {
        console.log('🚀 Starting Database Migration...');

        // Start Transaction
        await client.query('BEGIN');

        // Step 1: Apply Initial Schema
        if (fs.existsSync(schemaFile)) {
            console.log('📋 Reading initial schema...');
            const schemaSql = fs.readFileSync(schemaFile, 'utf8');
            console.log('🏗️  Creating tables...');
            await client.query(schemaSql);
            console.log('✅ Tables created successfully.');
        } else {
            console.error(`❌ Schema file not found at: ${schemaFile}`);
            throw new Error('Initial schema file missing');
        }

        // Step 2: Apply Constraints
        if (fs.existsSync(constraintsFile)) {
            console.log('📋 Reading constraints file...');
            const constraintsSql = fs.readFileSync(constraintsFile, 'utf8');
            console.log('🔄 Applying validation constraints...');
            await client.query(constraintsSql);
            console.log('✅ Constraints applied successfully.');
        } else {
            console.warn(`⚠️  Constraints file not found at: ${constraintsFile}`);
        }

        // Commit Transaction
        await client.query('COMMIT');

        console.log('\n=====================================================');
        console.log('✅ MIGRATION COMPLETED SUCCESSFULLY!');
        console.log('🔒 Database is ready for secure voting.');
        console.log('=====================================================\n');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('\n❌ MIGRATION FAILED:', error.message);
        console.error('⚠️  Transaction rolled back. No changes were made.\n');
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

runMigration();
