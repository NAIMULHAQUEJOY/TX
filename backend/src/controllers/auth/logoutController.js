// ============================================================
// FILE: src/controllers/auth/logoutController.js
// PURPOSE: Revoke refresh token on logout
// ============================================================

const pool = require("../../config/db");

const logoutController = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ success: false, message: "Refresh token required" });
    }

    await pool.query(
      "DELETE FROM refresh_tokens WHERE refresh_token = $1",
      [refreshToken]
    );

    return res.json({ success: true, message: "Logged out successfully" });
  } catch (err) {
    console.error("Logout error:", err);
    return res.status(500).json({ success: false, message: "Logout failed" });
  }
};

module.exports = logoutController;