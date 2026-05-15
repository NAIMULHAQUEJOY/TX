// ============================================================
// FILE: src/utils/generateToken.js
// PURPOSE: Generate access and refresh JWT tokens
// ============================================================

const jwt = require("jsonwebtoken");

// Access token — short lived (15 minutes)
const generateAccessToken = (user) => {
  return jwt.sign(
    {
      user_id: user.user_id,
      role: user.role,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
};

// Refresh token — long lived (7 days)
// NOTE: .env must have REFRESH_SECRET (not JWT_REFRESH_SECRET)
const generateRefreshToken = (user) => {
  return jwt.sign(
    { user_id: user.user_id },
    process.env.REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};