const pool = require('../../config/db');

const generateMonthlyBills = async () => {
  const tenants = await pool.query(
    `SELECT t.*, f.flat_id, f.rent_amount
     FROM tenants t
     JOIN flats f ON t.flat_id = f.flat_id`
  );

  const now = new Date();
  const month = now.toLocaleString('default', { month: 'long' });
  const year = now.getFullYear();

  for (const tenant of tenants.rows) {

    await pool.query(
      `INSERT INTO bills
      (tenant_id, flat_id, bill_type, month, year, amount, due_date, status)
      VALUES ($1,$2,'RENT',$3,$4,$5,NOW() + INTERVAL '7 days','unpaid')`,
      [
        tenant.tenant_id,
        tenant.flat_id,
        month,
        year,
        tenant.rent_amount
      ]
    );
  }

  console.log("Monthly bills generated");
};

module.exports = {
  generateMonthlyBills
};