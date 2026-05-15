const pool = require('../config/db');

const getRevenue = async () => {
  const result = await pool.query(
    `SELECT SUM(amount_paid) as total_revenue
     FROM payments`
  );

  return result.rows[0];
};

module.exports = {
  getRevenue
};