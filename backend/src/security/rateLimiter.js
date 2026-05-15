// ============================================================
// FILE: src/security/rateLimiter.js
// PURPOSE: Rate limit auth endpoints to prevent brute force
// ============================================================

const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // max 10 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again after 15 minutes.",
  },
});

module.exports = authLimiter;