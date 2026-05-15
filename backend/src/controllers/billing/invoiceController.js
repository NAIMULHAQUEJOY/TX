const pool = require('../../config/db');

const generateInvoice = async (req, res) => {
  try {
    const { bill_id } = req.body;

    const bill = await pool.query(
      "SELECT * FROM bills WHERE bill_id=$1",
      [bill_id]
    );

    const data = bill.rows[0];

    const invoice = await pool.query(
      `INSERT INTO invoices
      (bill_id, amount, status)
      VALUES ($1,$2,'generated')
      RETURNING *`,
      [bill_id, data.amount]
    );

    return res.json({
      success: true,
      invoice: invoice.rows[0]
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Invoice generation failed"
    });
  }
};

module.exports = {
  generateInvoice
};