const pool = require('../../config/db');
const { calculateRiskScore } = require('../../utils/ai/scoringEngine');

const getTenantRisk = async (tenant_id) => {

  const result = await pool.query(
    `
    SELECT 
      COUNT(CASE WHEN payment_status='unpaid' THEN 1 END) AS overdue_count,
      COUNT(*) FILTER (WHERE payment_status='late') AS late_payments,
      AVG(EXTRACT(DAY FROM due_date - payment_date)) AS avg_delay_days
    FROM bills
    WHERE tenant_id = $1
    `,
    [tenant_id]
  );

  const complaints = await pool.query(
    `SELECT COUNT(*) FROM complaints WHERE tenant_id=$1`,
    [tenant_id]
  );

  const tenant = {
    overdue_count: result.rows[0].overdue_count || 0,
    late_payments: result.rows[0].late_payments || 0,
    avg_delay_days: result.rows[0].avg_delay_days || 0,
    complaints_count: complaints.rows[0].count || 0
  };

  const score = calculateRiskScore(tenant);

  return {
    tenant_id,
    risk_score: score
  };
};

module.exports = { getTenantRisk };