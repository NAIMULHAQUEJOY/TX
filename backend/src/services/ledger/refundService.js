const pool = require('../../config/db');

const createRefund = async (data) => {

  const { payment_id, tenant_id, amount, reason } = data;

  const refund = await pool.query(
    `INSERT INTO refunds
    (payment_id, tenant_id, amount, reason)
    VALUES ($1,$2,$3,$4)
    RETURNING *`,
    [payment_id, tenant_id, amount, reason]
  );

  return refund.rows[0];
};

module.exports = { createRefund };