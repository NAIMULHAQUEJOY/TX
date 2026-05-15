const pool = require('../../config/db');

const reconcileBill = async (bill_id) => {

  const payments = await pool.query(
    `SELECT SUM(amount_paid) FROM payments WHERE bill_id=$1`,
    [bill_id]
  );

  const bill = await pool.query(
    `SELECT total_amount FROM bills WHERE bill_id=$1`,
    [bill_id]
  );

  const total_paid = payments.rows[0].sum || 0;
  const total_due = bill.rows[0].total_amount;

  const remaining = total_due - total_paid;

  await pool.query(
    `INSERT INTO payment_reconciliation
    (bill_id, total_due, total_paid, remaining, reconciliation_status)
    VALUES ($1,$2,$3,$4,$5)`,
    [
      bill_id,
      total_due,
      total_paid,
      remaining,
      remaining <= 0 ? 'settled' : 'pending'
    ]
  );

  return { total_due, total_paid, remaining };
};

module.exports = { reconcileBill };