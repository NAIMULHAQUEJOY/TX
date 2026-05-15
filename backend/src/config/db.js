require("dotenv").config();
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing in .env");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  // Neon requires SSL
  ssl: {
    rejectUnauthorized: false,
  },

  // Production tuning for SaaS
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Optional: log connection issues
pool.on("error", (err) => {
  console.error("Unexpected DB error:", err);
});

module.exports = pool;