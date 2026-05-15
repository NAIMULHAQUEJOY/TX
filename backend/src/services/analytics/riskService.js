const pool = require('../../config/db');

const getOverdueRisk = async () => {

  const result = await pool.query(`
    SELECT 
      tenant_id,
      COUNT(*) AS overdue_count,
      SUM(balance) AS total_due
    FROM bills
    WHERE payment_status = 'unpaid'
    GROUP BY tenant_id
    ORDER BY overdue_count DESC
  `);

  return result.rows;
};

module.exports = { getOverdueRisk };