// ============================================================
// FILE: src/routes/complaint/complaintRoutes.js
// PURPOSE: Complaint box routes — tenant submits, owner responds
// BASE URL: /api/complaints
// ============================================================

const router = require("express").Router();

const {
  createComplaint,
  getMyComplaints,
  getOwnerInbox,
  respondToComplaint,
  getComplaintById,
} = require("../../controllers/complaint/complaintController");

const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

// Tenant submits a complaint
// POST /api/complaints
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["tenant"]),
  createComplaint
);

// Tenant views their own complaints
// GET /api/complaints/mine
router.get(
  "/mine",
  authMiddleware,
  roleMiddleware(["tenant"]),
  getMyComplaints
);

// Owner views their complaint inbox
// GET /api/complaints/inbox
router.get(
  "/inbox",
  authMiddleware,
  roleMiddleware(["owner", "admin"]),
  getOwnerInbox
);

// Owner accepts or declines a complaint
// PATCH /api/complaints/:complaint_id/respond
router.patch(
  "/:complaint_id/respond",
  authMiddleware,
  roleMiddleware(["owner", "admin"]),
  respondToComplaint
);

// Get single complaint by ID
// GET /api/complaints/:complaint_id
router.get(
  "/:complaint_id",
  authMiddleware,
  getComplaintById
);

module.exports = router;