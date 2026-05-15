// ============================================================
// FILE: src/controllers/auth/loginController.js
// PURPOSE: Login user, return access + refresh tokens
// ============================================================

const bcrypt = require("bcryptjs");
const pool = require("../../config/db");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../../utils/generateToken");

const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    // --- Validation ---
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // --- Find user ---
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const user = result.rows[0];

    // --- Password check ---
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // --- Owner approval gate ---
    if (user.role === "OWNER" && user.approval_status !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Your owner account is pending admin approval",
      });
    }

    // --- Generate tokens ---
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // --- Replace old refresh token (single session per user) ---
    await pool.query("DELETE FROM refresh_tokens WHERE user_id = $1", [user.user_id]);
    await pool.query(
      "INSERT INTO refresh_tokens (user_id, refresh_token) VALUES ($1, $2)",
      [user.user_id, refreshToken]
    );

    // --- Return safe user (no password hash) ---
    const { password_hash, ...safeUser } = user;

    return res.json({
      success: true,
      user: safeUser,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, message: "Login failed" });
  }
};

module.exports = loginController;