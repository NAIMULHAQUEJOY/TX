const cron = require('node-cron');
const { applyOverdue } = require('../services/billing/overdueService');

cron.schedule('0 0 * * *', async () => {
  console.log("Running Overdue Job...");
  await applyOverdue();
});