/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * PostgreSQL Database Connection Pool
 * =====================================================
 */

const { Pool } = require('pg');
require('dotenv').config();

// =====================================================
// PRODUCTION SECURITY: Database Password Sanity Check
// =====================================================
// Prevent server startup if using default/weak password in production
const DEFAULT_WEAK_PASSWORDS = ['college_admin_2025', 'password', 'admin', 'postgres'];

if (process.env.NODE_ENV === 'production') {
    const dbPassword = process.env.DB_PASSWORD;

    if (!dbPassword || DEFAULT_WEAK_PASSWORDS.includes(dbPassword)) {
        console.error('\n' + '='.repeat(70));
        console.error('🚨 CRITICAL SECURITY ERROR - WEAK DATABASE PASSWORD DETECTED');
        console.error('='.repeat(70));
        console.error('Cannot start server in production with default/weak password!');
        console.error('');
        console.error('Current password detected: ' + (dbPassword || '(not set)'));
        console.error('');
        console.error('IMMEDIATE ACTIONS REQUIRED:');
        console.error('  1. Generate a strong random password:');
        console.error('     node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
        console.error('  2. Update DB_PASSWORD in your production .env file');
        console.error('  3. Update the PostgreSQL user password to match');
        console.error('  4. Restart the server');
        console.error('');
        console.error('⚠️  SECURITY BEST PRACTICES:');
        console.error('  - Use different passwords for dev/staging/production');
        console.error('  - Store production passwords in secure vaults');
        console.error('  - Rotate passwords every 90 days');
        console.error('  - Never commit passwords to version control');
        console.error('='.repeat(70) + '\n');
        process.exit(1);
    }
}

// Database connection configuration
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'college_voting',
    max: 20, // Maximum number of clients in the pool
    idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
    connectionTimeoutMillis: 2000, // Return error after 2 seconds if no connection available
    // CRITICAL: Enforce IST timezone for all database operations
    options: '-c timezone=Asia/Kolkata'
});

// Test database connection
pool.on('connect', () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log('✓ Database connected successfully');
    }
});

pool.on('error', (err) => {
    console.error('Unexpected database error:', err);
    process.exit(-1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
    await pool.end();
    process.exit(0);
});

module.exports = pool;
