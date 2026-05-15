const calculateRiskScore = (tenant) => {

  let score = 0;

  // 📉 Late payments
  score += tenant.late_payments * 15;

  // 📉 Overdue bills
  score += tenant.overdue_count * 20;

  // 📉 Payment delays
  score += tenant.avg_delay_days * 2;

  // 📉 Complaints frequency
  score += tenant.complaints_count * 5;

  // 📊 Normalize
  if (score > 100) score = 100;

  return score;
};

module.exports = { calculateRiskScore };