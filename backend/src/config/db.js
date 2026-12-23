const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Prevent unhandled error events from crashing the Node process if an idle DB client drops
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL client error:', err.message);
});

async function testDbConnection() {
  const result = await pool.query('SELECT NOW() AS current_time');
  return result.rows[0];
}

module.exports = {
  pool,
  testDbConnection,
};
