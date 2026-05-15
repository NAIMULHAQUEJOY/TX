const pool = require("../config/db");

const getMonthlyRevenue = async () => {
  return await pool.query(
    `SELECT DATE_TRUNC('month', payment_date) as month,
            SUM(amount_paid) as revenue
     FROM payments
     GROUP BY month
     ORDER BY month DESC`
  );
};

module.exports = { getMonthlyRevenue };