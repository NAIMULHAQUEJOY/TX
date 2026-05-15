const pool = require('../../config/db');

const reconcilePayment = async ({
  bill_id,
  tenant_id,
  amount,
  method,
  trx
}) => {

  // Insert payment
  const payment = await pool.query(
    `INSERT INTO payments
    (bill_id, tenant_id, amount_paid, payment_method, transaction_ref)
    VALUES ($1,$2,$3,$4,$5)
    RETURNING *`,
    [bill_id, tenant_id, amount, method, trx]
  );

  // Update bill
  await pool.query(
    `UPDATE bills
     SET status = 'paid'
     WHERE bill_id = $1`,
    [bill_id]
  );

  return payment.rows[0];
};

module.exports = { reconcilePayment };