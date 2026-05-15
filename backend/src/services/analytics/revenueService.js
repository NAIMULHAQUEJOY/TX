const pool = require('../../config/db');

const getMonthlyRevenue = async (year) => {

  const result = await pool.query(
    `
    SELECT 
      EXTRACT(MONTH FROM payment_date) AS month,
      SUM(amount_paid) AS total_revenue
    FROM payments
    WHERE EXTRACT(YEAR FROM payment_date) = $1
    GROUP BY month
    ORDER BY month
    `,
    [year]
  );

  return result.rows;
};

module.exports = { getMonthlyRevenue };