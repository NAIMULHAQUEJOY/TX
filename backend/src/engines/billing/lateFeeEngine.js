const pool = require('../../config/db');

const applyLateFees = async () => {

  const overdueBills = await pool.query(
    `SELECT * FROM bills
     WHERE status = 'unpaid'
     AND due_date < NOW()`
  );

  for (const bill of overdueBills.rows) {

    const fee = bill.amount * 0.02; // 2% daily penalty

    await pool.query(
      `UPDATE bills
       SET late_fee = late_fee + $1,
           total_amount = amount + previous_due + late_fee,
           status = 'overdue'
       WHERE bill_id = $2`,
      [fee, bill.bill_id]
    );
  }
};

module.exports = {
  applyLateFees
};