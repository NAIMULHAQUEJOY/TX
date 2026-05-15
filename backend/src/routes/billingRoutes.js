const router = require("express").Router();

// Controllers
const { createBillController } = require("../controllers/billing/billController");
const { payBill } = require("../controllers/billing/paymentController");
const { getRevenueDashboard } = require("../controllers/billing/adminFinanceController");
const { getTenantTimeline } = require("../controllers/billing/timelineController");

// Middleware (IMPORTANT for SaaS)
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// =======================
// BILLING CORE
// =======================

router.post(
  "/bill",
  authMiddleware,
  roleMiddleware(["owner", "admin"]),
  createBillController
);

router.post(
  "/pay",
  authMiddleware,
  roleMiddleware(["tenant"]),
  payBill
);

// =======================
// ADMIN DASHBOARD
// =======================

router.get(
  "/admin/revenue",
  authMiddleware,
  roleMiddleware(["admin"]),
  getRevenueDashboard
);

// =======================
// TENANT VIEW
// =======================

router.get(
  "/tenant/:tenant_id/timeline",
  authMiddleware,
  roleMiddleware(["tenant", "owner", "admin"]),
  getTenantTimeline
);

module.exports = router;