const pool = require('./config/db');
const bcrypt = require('bcrypt');

async function resetAdmin() {
    try {
        const newPassword = process.argv[2];

        if (!newPassword) {
            console.error('Error: Please provide a new password as an argument.');
            console.error('Usage: node reset_admin.js <new_password>');
            process.exit(1);
        }

        const passwordHash = await bcrypt.hash(newPassword, 12);
        await pool.query('UPDATE Admins SET password_hash = $1 WHERE username = $2', [passwordHash, 'admin']);
        console.log('Admin password reset successfully.');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

resetAdmin();
