const { getRevenue } = require('../analytics/revenueAnalytics');
const { getTenantStats } = require('../analytics/tenantAnalytics');
const { detectFraud } = require('../fraud/fraudDetector');

const getAdminDashboard = async (req, res) => {

  const revenue = await getRevenue();
  const tenants = await getTenantStats();
  const fraud = await detectFraud();

  res.json({
    revenue,
    tenants,
    fraudAlerts: fraud.length
  });
};

module.exports = {
  getAdminDashboard
};