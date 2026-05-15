const pool = require("../../config/db");

const createBillService = async (billData) => {
  const {
    tenant_id,
    flat_id,
    bill_type,
    month,
    year,
    amount,
    previous_due,
    late_fee,
    total_amount,
    due_date
  } = billData;

  const result = await pool.query(
    `
    INSERT INTO bills (
      tenant_id,
      flat_id,
      bill_type,
      month,
      year,
      amount,
      previous_due,
      late_fee,
      total_amount,
      due_date
    )

    VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10
    )

    RETURNING *
    `,
    [
      tenant_id,
      flat_id,
      bill_type,
      month,
      year,
      amount,
      previous_due,
      late_fee,
      total_amount,
      due_date
    ]
  );

  return result.rows[0];
};

module.exports = {
  createBillService
};