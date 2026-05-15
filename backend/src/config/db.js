// =============================================
// TenantX Backend
// Company: Netherline Innovations
// File: db.js
// =============================================

require("dotenv").config();

const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing in .env");
}

const isProduction = process.env.NODE_ENV === "production";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  ssl: process.env.DATABASE_URL.includes("neon.tech")
    ? {
        rejectUnauthorized: false,
      }
    : false,

  // Enterprise Pool Configuration
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("connect", () => {
  console.log("PostgreSQL Connected");
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL Error:", err);
});

module.exports = pool;