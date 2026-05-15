const generateInsights = async (financialData) => {

  const insights = [];

  financialData.forEach(item => {

    if (item.overdue_count > 3) {
      insights.push({
        type: 'HIGH_RISK',
        message: `Tenant ${item.tenant_id} has high overdue risk`
      });
    }

    if (item.profit < 0) {
      insights.push({
        type: 'LOSS_WARNING',
        message: `Building is running at loss`
      });
    }

  });

  return insights;
};

module.exports = { generateInsights };