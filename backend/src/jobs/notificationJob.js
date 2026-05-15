const cron = require("node-cron");
const pool = require("../config/db");
const { sendEmail } = require("../services/notifications/emailService");

cron.schedule("0 9 * * *", async () => {
  console.log("Running notification job...");

  // Bills due in 3 days
  const bills = await pool.query(
    `SELECT b.*, u.email
     FROM bills b
     JOIN tenants t ON b.tenant_id = t.tenant_id
     JOIN users u ON t.user_id = u.user_id
     WHERE b.due_date = CURRENT_DATE + INTERVAL '3 days'`
  );

  for (const bill of bills.rows) {
    await sendEmail({
      to: bill.email,
      subject: "Rent Due Reminder",
      text: `Your bill of ${bill.amount} is due in 3 days`
    });
  }
});