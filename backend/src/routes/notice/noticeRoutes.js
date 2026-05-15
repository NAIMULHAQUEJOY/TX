// ============================================================
// FILE: src/routes/notice/noticeRoutes.js
// PURPOSE: Notice board routes — owner posts, tenants read
// BASE URL: /api/notices
// ============================================================

const router = require("express").Router();

const {
  createNotice,
  getNoticesForTenant,
  getOwnerNotices,
  markNoticeRead,
  deleteNotice,
} = require("../../controllers/notice/noticeController");

const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

// Owner posts a notice
// POST /api/notices
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["owner", "admin"]),
  createNotice
);

// Tenant fetches notices (with read status)
// GET /api/notices
router.get(
  "/",
  authMiddleware,
  roleMiddleware(["tenant"]),
  getNoticesForTenant
);

// Owner views their posted notices
// GET /api/notices/owner
router.get(
  "/owner",
  authMiddleware,
  roleMiddleware(["owner", "admin"]),
  getOwnerNotices
);

// Tenant marks a notice as read
// POST /api/notices/:notice_id/read
router.post(
  "/:notice_id/read",
  authMiddleware,
  roleMiddleware(["tenant"]),
  markNoticeRead
);

// Owner deletes a notice
// DELETE /api/notices/:notice_id
router.delete(
  "/:notice_id",
  authMiddleware,
  roleMiddleware(["owner", "admin"]),
  deleteNotice
);

module.exports = router;