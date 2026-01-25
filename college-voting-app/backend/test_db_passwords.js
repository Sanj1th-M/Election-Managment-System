
const { Client } = require('pg');

const candidates = [
    'college_admin_2025',
    'password',
    'admin',
    'postgres',
    'teacher_password_2025',
    'root',
    '123456',
    ''
];

async function testPassword(password) {
    const client = new Client({
        user: 'postgres',
        host: 'localhost',
        database: 'college_voting',
        password: password,
        port: 5432,
    });

    try {
        await client.connect();
        console.log(`SUCCESS: Password is "${password}"`);
        await client.end();
        process.exit(0);
    } catch (err) {
        // console.log(`Failed for: "${password}" - ${err.message}`);
        await client.end().catch(() => { });
    }
}

async function run() {
    console.log('Testing candidate passwords...');
    for (const p of candidates) {
        await testPassword(p);
    }
    console.log('FAILURE: No working password found in candidates list.');
    process.exit(1);
}

run();
