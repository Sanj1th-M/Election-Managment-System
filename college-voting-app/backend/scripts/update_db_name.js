const pool = require('../config/db');

const updateDB = async () => {
    try {
        console.log('Connecting to database...');
        const client = await pool.connect();
        console.log('Connected.');

        console.log('Checking if "name" column exists in "Voters" table...');
        const res = await client.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='voters' AND column_name='name';
        `);

        if (res.rows.length === 0) {
            console.log('Column "name" does not exist. Adding it...');
            await client.query(`
                ALTER TABLE Voters 
                ADD COLUMN name VARCHAR(200);
            `);
            console.log('Column "name" added successfully.');
        } else {
            console.log('Column "name" already exists.');
        }

        client.release();
        process.exit(0);
    } catch (err) {
        console.error('Error updating database:', err);
        process.exit(1);
    }
};

updateDB();
