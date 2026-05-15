const pool = require('../../config/db');

const getRevenueDashboard = async (req, res) => {

  const revenue = await pool.query(
    `SELECT SUM(amount_paid) as total_revenue FROM payments`
  );

  const pending = await pool.query(
    `SELECT COUNT(*) FROM bills WHERE status='unpaid'`
  );

  const overdue = await pool.query(
    `SELECT COUNT(*) FROM bills WHERE status='overdue'`
  );

  res.json({
    totalRevenue: revenue.rows[0],
    pendingBills: pending.rows[0],
    overdueBills: overdue.rows[0]
  });
};

module.exports = { getRevenueDashboard };