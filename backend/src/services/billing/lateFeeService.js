const pool = require('../../config/db');

const applyLateFee = async (bill_id, fee) => {

  const result = await pool.query(
    `UPDATE bills
     SET late_fee = late_fee + $1,
         total_amount = amount + previous_due + late_fee
     WHERE bill_id = $2
     RETURNING *`,
    [fee, bill_id]
  );

  return result.rows[0];
};

module.exports = {
  applyLateFee
};