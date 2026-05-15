const router = require("express").Router();

const {
  createBillController,
  getBillsController
} = require("../controllers/billing/billController");

const {
  payBill
} = require("../controllers/billing/paymentController");

// Bills
router.post("/create", createBillController);
router.get("/", getBillsController);

// Payments
router.post("/pay", payBill);

module.exports = router;