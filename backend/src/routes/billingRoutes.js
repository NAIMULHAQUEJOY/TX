// ============================================================
// FILE: src/routes/billing/billingRoutes.js
// PURPOSE: All billing related routes with auth + role guards
// BASE URL: /api/billing
// ============================================================

const router = require("express").Router();

const { createBillController, getBillsController, getTenantBillsController } = require("../../controllers/billing/billController");
const { payBill, getPaymentHistory } = require("../../controllers/billing/paymentController");

const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

// ----- BILLS -----

// Owner/admin creates a bill for a tenant
// POST /api/billing/bill
router.post(
  "/bill",
  authMiddleware,
  roleMiddleware(["owner", "admin"]),
  createBillController
);

// Admin/owner sees all bills
// GET /api/billing/bills
router.get(
  "/bills",
  authMiddleware,
  roleMiddleware(["owner", "admin"]),
  getBillsController
);

// Tenant sees their own bills
// GET /api/billing/tenant/:tenant_id
router.get(
  "/tenant/:tenant_id",
  authMiddleware,
  getTenantBillsController
);

// ----- PAYMENTS -----

// Tenant pays a bill
// POST /api/billing/pay
router.post(
  "/pay",
  authMiddleware,
  roleMiddleware(["tenant"]),
  payBill
);

// Get payment history for a tenant
// GET /api/billing/payments/:tenant_id
router.get(
  "/payments/:tenant_id",
  authMiddleware,
  getPaymentHistory
);

module.exports = router;