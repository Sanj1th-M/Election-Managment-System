require('dotenv').config();
const { Client } = require('pg');

const requiredEnvVars = ['DB_USER', 'DB_HOST', 'DB_NAME', 'DB_PASSWORD', 'DB_PORT'];
const missingVars = requiredEnvVars.filter(key => !process.env[key]);

if (missingVars.length > 0) {
  console.error(
    `❌ CRITICAL ERROR: Missing required environment variables: ${missingVars.join(', ')}`
  );
  process.exit(1);
}

async function checkDatabaseConnection() {
  const client = new Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
  });

  try {
    await client.connect();
    console.log('✅ SUCCESS: Secure database connection established successfully.');
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error(`❌ CONNECTION FAILED: ${err.message}`);
    await client.end().catch(() => {});
    process.exit(1);
  }
}

checkDatabaseConnection();
