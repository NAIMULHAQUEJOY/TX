// ============================================================
// FILE: src/controllers/auth/registerController.js
// PURPOSE: Register a new user (tenant or owner)
// ============================================================

const bcrypt = require("bcryptjs");
const pool = require("../../config/db");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../../utils/generateToken");

const registerController = async (req, res) => {
  try {
    const { full_name, email, password, phone, role } = req.body;

    // --- Validation ---
    if (!full_name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "full_name, email, password and role are required",
      });
    }

    const validRoles = ["TENANT", "OWNER"];
    if (!validRoles.includes(role.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: "Role must be TENANT or OWNER",
      });
    }

    // --- Check duplicate ---
    const existing = await pool.query(
      "SELECT user_id FROM users WHERE email = $1",
      [email]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // --- Hash password ---
    const password_hash = await bcrypt.hash(password, 12);

    // --- Insert user ---
    // Owners require admin approval; tenants are auto-approved
    const result = await pool.query(
      `INSERT INTO users
        (full_name, email, password_hash, phone, role, approval_status, must_change_password)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING user_id, full_name, email, phone, role, approval_status, created_at`,
      [
        full_name,
        email,
        password_hash,
        phone || null,
        role.toUpperCase(),
        role.toUpperCase() === "OWNER" ? "pending" : "approved",
        false,
      ]
    );

    const user = result.rows[0];

    // --- Tokens ---
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await pool.query(
      "INSERT INTO refresh_tokens (user_id, refresh_token) VALUES ($1, $2)",
      [user.user_id, refreshToken]
    );

    return res.status(201).json({
      success: true,
      message:
        user.role === "OWNER"
          ? "Owner registered. Awaiting admin approval."
          : "Registration successful.",
      user,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ success: false, message: "Registration failed" });
  }
};

module.exports = registerController;