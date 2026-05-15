const { getBuildingProfit } = require('../../services/analytics/profitService');

const financeUpdate = async (req, res) => {
  try {

    const io = req.app.get('io');
    const { building_id, tenant_id } = req.params;

    // 📊 Get profit data
    const data = await getBuildingProfit(building_id);

    const revenue = data.revenue;
    const profit = data.profit;

    // 🔔 REAL-TIME EVENTS (ADMIN DASHBOARD)

    io.to('admin').emit('revenue_update', {
      month: new Date().getMonth() + 1,
      total: revenue
    });

    io.to('admin').emit('profit_update', {
      building_id,
      profit
    });

    io.to('admin').emit('risk_alert', {
      tenant_id: tenant_id || null,
      risk_level: profit < 0 ? 'HIGH' : 'NORMAL'
    });

    return res.json({
      success: true,
      revenue,
      profit
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

module.exports = { financeUpdate };