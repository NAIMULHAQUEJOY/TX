const { getMonthlyRevenue } = require('../../services/analytics/revenueService');

const monthlyRevenue = async (req, res) => {
  try {

    const { year } = req.params;

    const data = await getMonthlyRevenue(year);

    res.json({
      success: true,
      data
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { monthlyRevenue };