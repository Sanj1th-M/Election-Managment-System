/**
 * Simple check for candidate photo URLs
 */
require('dotenv').config();
const pool = require('./config/db');

async function check() {
    const res = await pool.query(`
        SELECT name, photo_url 
        FROM Candidates 
        WHERE election_id = (SELECT id FROM Elections WHERE is_active = TRUE LIMIT 1)
        ORDER BY name
    `);

    console.log('\n=== Candidate Photo URLs ===\n');
    res.rows.forEach(c => {
        console.log(`Name: ${c.name}`);
        console.log(`Photo URL: ${c.photo_url || 'NULL'}`);
        console.log('---');
    });

    process.exit(0);
}

check().catch(err => {
    console.error(err);
    process.exit(1);
});
