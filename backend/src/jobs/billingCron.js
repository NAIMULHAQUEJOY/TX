const cron = require('node-cron');
const pool = require('../config/db');
const { generateMonthlyBills } = require('../engines/billing/recurringBillingEngine');

cron.schedule('0 0 1 * *', async () => {
  console.log("Running Monthly Billing Cron...");

  try {
    await generateMonthlyBills();
  } catch (err) {
    console.error("Billing Cron Failed", err);
  }
});