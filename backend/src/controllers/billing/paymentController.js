const pool = require("../../config/db");

const payBill = async (req, res) => {
  const client = await pool.connect();

  try {
    const { bill_id, tenant_id, amount } = req.body;

    await client.query("BEGIN");

    const payment = await client.query(
      `INSERT INTO payments
      (bill_id, tenant_id, amount_paid, payment_date)
      VALUES ($1,$2,$3,NOW())
      RETURNING *`,
      [bill_id, tenant_id, amount]
    );

    await client.query(
      `UPDATE bills SET status='paid' WHERE bill_id=$1`,
      [bill_id]
    );

    await client.query("COMMIT");

    return res.json({
      success: true,
      payment: payment.rows[0]
    });

  } catch (err) {
    await client.query("ROLLBACK");

    return res.status(500).json({
      success: false,
      error: err.message
    });

  } finally {
    client.release();
  }
};

module.exports = { payBill };