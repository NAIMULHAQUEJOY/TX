const pool = require('../../config/db');

const getBuildingProfit = async (building_id) => {

  const revenue = await pool.query(
    `
    SELECT SUM(p.amount_paid)
    FROM payments p
    JOIN bills b ON p.bill_id = b.bill_id
    JOIN flats f ON b.flat_id = f.flat_id
    WHERE f.building_id = $1
    `,
    [building_id]
  );

  const expenses = await pool.query(
    `
    SELECT SUM(service_charge + electric_charge + gas_charge)
    FROM bills
    WHERE flat_id IN (
      SELECT flat_id FROM flats WHERE building_id = $1
    )
    `,
    [building_id]
  );

  return {
    revenue: revenue.rows[0].sum || 0,
    expenses: expenses.rows[0].sum || 0,
    profit: (revenue.rows[0].sum || 0) - (expenses.rows[0].sum || 0)
  };
};

module.exports = { getBuildingProfit };