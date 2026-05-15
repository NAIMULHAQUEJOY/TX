const pool = require('../../config/db');

const applyOverdue = async () => {

  const overdueBills = await pool.query(
    `SELECT * FROM bills
     WHERE status = 'unpaid'
     AND due_date < NOW()`
  );

  for (const bill of overdueBills.rows) {

    const fee = bill.amount * 0.02;

    await pool.query(
      `UPDATE bills
       SET late_fee = late_fee + $1,
           status = 'overdue',
           total_amount = amount + previous_due + late_fee
       WHERE bill_id = $2`,
      [fee, bill.bill_id]
    );
  }
};

module.exports = { applyOverdue };