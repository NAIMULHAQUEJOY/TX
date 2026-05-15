const pool = require('../../config/db');

const getTenantTimeline = async (req, res) => {

  const { tenant_id } = req.params;

  const bills = await pool.query(
    `SELECT * FROM bills
     WHERE tenant_id = $1
     ORDER BY created_at DESC`,
    [tenant_id]
  );

  const payments = await pool.query(
    `SELECT * FROM payments
     WHERE tenant_id = $1
     ORDER BY payment_date DESC`,
    [tenant_id]
  );

  res.json({
    bills: bills.rows,
    payments: payments.rows
  });
};

module.exports = { getTenantTimeline };