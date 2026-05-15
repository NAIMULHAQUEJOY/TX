// ============================================================
// FILE: src/middleware/roleMiddleware.js
// PURPOSE: Restrict route access based on user role
// USAGE:   roleMiddleware(["owner", "admin"])
// ============================================================

const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    // req.user is set by authMiddleware
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    const userRole = req.user.role?.toLowerCase();
    const allowed = allowedRoles.map((r) => r.toLowerCase());

    if (!allowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(" or ")}`,
      });
    }

    next();
  };
};

module.exports = roleMiddleware;