/**
 * Quick Debug Script to Check Candidate Photo URLs
 * Run this in your backend directory: node debug_candidate_photos.js
 */

require('dotenv').config();
const pool = require('./config/db');

async function checkCandidatePhotos() {
    try {
        console.log('\n=== Checking Candidate Photo URLs ===\n');

        // Get active election
        const electionResult = await pool.query(
            'SELECT id, name FROM Elections WHERE is_active = TRUE LIMIT 1'
        );

        if (electionResult.rows.length === 0) {
            console.log('❌ No active election found');
            process.exit(0);
        }

        const election = electionResult.rows[0];
        console.log(`✅ Active Election: ${election.name} (ID: ${election.id})\n`);

        // Get candidates with photo URLs
        const candidatesResult = await pool.query(
            `SELECT id, name, photo_url, position_id 
             FROM Candidates 
             WHERE election_id = $1 
             ORDER BY name`,
            [election.id]
        );

        if (candidatesResult.rows.length === 0) {
            console.log('❌ No candidates found for this election');
            process.exit(0);
        }

        console.log(`Found ${candidatesResult.rows.length} candidates:\n`);

        candidatesResult.rows.forEach((candidate, index) => {
            console.log(`${index + 1}. ${candidate.name}`);
            console.log(`   ID: ${candidate.id}`);
            console.log(`   Position ID: ${candidate.position_id}`);

            if (candidate.photo_url) {
                console.log(`   ✅ Photo URL: ${candidate.photo_url}`);
            } else {
                console.log(`   ❌ Photo URL: NULL or empty`);
            }
            console.log('');
        });

        // Check uploads directory
        const fs = require('fs');
        const path = require('path');
        const uploadsDir = path.join(__dirname, 'uploads');

        console.log('\n=== Files in uploads directory ===\n');

        if (fs.existsSync(uploadsDir)) {
            const files = fs.readdirSync(uploadsDir);
            console.log(`Found ${files.length} files:`);
            files.forEach(file => console.log(`  - ${file}`));
        } else {
            console.log('❌ uploads directory does not exist!');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkCandidatePhotos();
