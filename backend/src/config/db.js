// ============================================================
// FILE: src/config/db.js
// PURPOSE: Neon PostgreSQL connection pool
// ============================================================

require("dotenv").config();
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing in .env");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("neon.tech")
    ? { rejectUnauthorized: false }
    : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("connect", () => {
  console.log("✅ PostgreSQL Connected to Neon");
});

pool.on("error", (err) => {
  console.error("❌ Unexpected PostgreSQL Error:", err);
});

module.exports = pool;