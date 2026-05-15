// ============================================================
// FILE: src/middleware/errorHandler.js
// PURPOSE: Global express error handler (must be last middleware)
// ============================================================

const errorHandler = (err, req, res, next) => {
  console.error("GLOBAL ERROR:", err);

  return res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
};

module.exports = errorHandler;