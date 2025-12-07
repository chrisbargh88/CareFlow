// src/config/db.js
const mysql = require('mysql2/promise');

let pool;

async function initDb() {
  if (pool) return pool;

  pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  await pool.query('SELECT 1');
  console.log('✅ [DB] MySQL pool initialised');

  return pool;
}

function getDb() {
  if (!pool) {
    throw new Error('Database not initialised. Call initDb() first.');
  }
  return pool;
}

module.exports = {
  initDb,
  getDb
};
