// ============================================================
// FILE: src/controllers/auth/refreshController.js
// PURPOSE: Issue a new access token using a valid refresh token
// NOTE: .env must have REFRESH_SECRET
// ============================================================

const jwt = require("jsonwebtoken");
const pool = require("../../config/db");
const { generateAccessToken } = require("../../utils/generateToken");

const refreshController = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ success: false, message: "No refresh token provided" });
    }

    // --- Verify signature ---
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    } catch {
      return res.status(403).json({ success: false, message: "Invalid or expired refresh token" });
    }

    // --- Check token exists in DB (not revoked) ---
    const stored = await pool.query(
      "SELECT * FROM refresh_tokens WHERE user_id = $1 AND refresh_token = $2",
      [decoded.user_id, refreshToken]
    );
    if (stored.rows.length === 0) {
      return res.status(403).json({ success: false, message: "Refresh token revoked" });
    }

    // --- Get fresh user record ---
    const userResult = await pool.query(
      "SELECT * FROM users WHERE user_id = $1",
      [decoded.user_id]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const accessToken = generateAccessToken(userResult.rows[0]);

    return res.json({ success: true, accessToken });
  } catch (err) {
    console.error("Refresh error:", err);
    return res.status(500).json({ success: false, message: "Token refresh failed" });
  }
};

module.exports = refreshController;