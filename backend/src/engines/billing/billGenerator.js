// =====================================================
// TenantX by Netherline Innovations
// File: billGenerator.js
// Purpose: Core Bill Generation Engine
// =====================================================

const pool = require('../../config/db');

/**
 * Generate a single bill for a tenant
 */
const generateBill = async ({
  tenant_id,
  flat_id,
  bill_type,
  amount,
  month,
  year,
  due_days = 7
}) => {
  try {

    // 1. Get previous unpaid dues (if any)
    const previousDueResult = await pool.query(
      `SELECT COALESCE(SUM(total_amount), 0) AS previous_due
       FROM bills
       WHERE tenant_id = $1 AND status != 'paid'`,
      [tenant_id]
    );

    const previous_due = parseFloat(previousDueResult.rows[0].previous_due);

    // 2. Calculate total amount
    const total_amount = parseFloat(amount) + previous_due;

    // 3. Set due date
    const due_date = new Date();
    due_date.setDate(due_date.getDate() + due_days);

    // 4. Insert bill
    const billResult = await pool.query(
      `INSERT INTO bills (
        tenant_id,
        flat_id,
        bill_type,
        month,
        year,
        amount,
        previous_due,
        late_fee,
        total_amount,
        status,
        due_date
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,0,$8,'unpaid',$9)
      RETURNING *`,
      [
        tenant_id,
        flat_id,
        bill_type,
        month,
        year,
        amount,
        previous_due,
        total_amount,
        due_date
      ]
    );

    return billResult.rows[0];

  } catch (error) {
    console.error("Bill Generation Error:", error);
    throw new Error("Bill generation failed");
  }
};

/**
 * Generate monthly bills for ALL tenants (used in cron)
 */
const generateMonthlyBillsForAllTenants = async () => {
  try {

    // 1. Get all active tenants with flats
    const tenants = await pool.query(
      `SELECT t.tenant_id, t.current_flat_id, f.rent_amount
       FROM tenants t
       JOIN flats f ON f.flat_id = t.current_flat_id
       WHERE t.status = 'active'`
    );

    const now = new Date();
    const month = now.toLocaleString('default', { month: 'long' });
    const year = now.getFullYear();

    const createdBills = [];

    // 2. Loop tenants and generate rent bills
    for (const tenant of tenants.rows) {

      const bill = await generateBill({
        tenant_id: tenant.tenant_id,
        flat_id: tenant.current_flat_id,
        bill_type: 'RENT',
        amount: tenant.rent_amount,
        month,
        year
      });

      createdBills.push(bill);
    }

    console.log(`✅ Generated ${createdBills.length} monthly bills`);

    return createdBills;

  } catch (error) {
    console.error("Monthly Billing Error:", error);
    throw error;
  }
};

module.exports = {
  generateBill,
  generateMonthlyBillsForAllTenants
};