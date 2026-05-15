// ============================================================
// FILE: src/controllers/billing/billController.js
// PURPOSE: Create bills and fetch bill list
// ============================================================

const pool = require("../../config/db");

// POST /api/billing/bill  — owner/admin creates a bill for a tenant
const createBillController = async (req, res) => {
  try {
    const {
      tenant_id,
      flat_id,
      bill_type,   // RENT | ELECTRIC | GAS | SERVICE
      month,
      year,
      amount,
      due_days = 7,
    } = req.body;

    if (!tenant_id || !flat_id || !bill_type || !amount) {
      return res.status(400).json({ success: false, message: "tenant_id, flat_id, bill_type, amount required" });
    }

    // Carry over any unpaid balance
    const prevDueResult = await pool.query(
      `SELECT COALESCE(SUM(total_amount), 0) AS previous_due
       FROM bills WHERE tenant_id = $1 AND status != 'paid'`,
      [tenant_id]
    );
    const previous_due = parseFloat(prevDueResult.rows[0].previous_due);
    const total_amount  = parseFloat(amount) + previous_due;

    const due_date = new Date();
    due_date.setDate(due_date.getDate() + due_days);

    const bill = await pool.query(
      `INSERT INTO bills
         (tenant_id, flat_id, bill_type, month, year,
          amount, previous_due, late_fee, total_amount, status, due_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,0,$8,'unpaid',$9)
       RETURNING *`,
      [tenant_id, flat_id, bill_type, month, year, amount, previous_due, total_amount, due_date]
    );

    // Real-time: notify tenant via socket
    const io = req.app.get("io");
    if (io) {
      io.to(`tenant:${tenant_id}`).emit("bill_created", {
        bill: bill.rows[0],
        message: `New ${bill_type} bill of ${total_amount} generated`,
      });
    }

    return res.status(201).json({ success: true, bill: bill.rows[0] });
  } catch (err) {
    console.error("createBill error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/billing/bills  — list all bills (admin/owner)
const getBillsController = async (req, res) => {
  try {
    const bills = await pool.query(
      "SELECT * FROM bills ORDER BY created_at DESC"
    );
    return res.json({ success: true, bills: bills.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/billing/tenant/:tenant_id  — tenant's own bills
const getTenantBillsController = async (req, res) => {
  try {
    const { tenant_id } = req.params;

    // Tenant can only see own bills
    if (req.user.role === "TENANT" && req.user.user_id !== tenant_id) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const bills = await pool.query(
      "SELECT * FROM bills WHERE tenant_id = $1 ORDER BY created_at DESC",
      [tenant_id]
    );
    return res.json({ success: true, bills: bills.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createBillController,
  getBillsController,
  getTenantBillsController,
};