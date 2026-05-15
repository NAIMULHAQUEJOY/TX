const pool = require("../../config/db");

const createBillController = async (req, res) => {
  try {
    const {
      tenant_id,
      flat_id,
      amount,
      bill_type
    } = req.body;

    const bill = await pool.query(
      `INSERT INTO bills
      (tenant_id, flat_id, amount, bill_type, status, created_at)
      VALUES ($1,$2,$3,$4,'unpaid',NOW())
      RETURNING *`,
      [tenant_id, flat_id, amount, bill_type]
    );

    return res.json({
      success: true,
      bill: bill.rows[0]
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

const getBillsController = async (req, res) => {
  try {
    const bills = await pool.query(
      `SELECT * FROM bills ORDER BY created_at DESC`
    );

    return res.json({
      success: true,
      bills: bills.rows
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

module.exports = {
  createBillController,
  getBillsController
};