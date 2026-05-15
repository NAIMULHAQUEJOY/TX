const { getTenantRisk } = require('../../services/ai/riskScoreService');
const { calculateRentAdjustment } = require('../../services/ai/rentAdjustmentService');

const riskAnalysis = async (req, res) => {
  try {

    const io = req.app.get('io');

    const { tenant_id, owner_id, base_rent } = req.body;

    // 🧠 AI RISK SCORE
    const riskData = await getTenantRisk(tenant_id);

    const risk_score = riskData.risk_score;

    // 💰 SMART RENT CALCULATION
    const new_rent = calculateRentAdjustment(risk_score, base_rent);

    // 🚨 RISK ALERT
    io.to('admin').emit('ai_risk_alert', {
      tenant_id,
      risk_score
    });

    // 🚨 FRAUD ALERT (example condition)
    if (risk_score > 85) {
      io.to('admin').emit('fraud_alert', {
        tenant_id,
        message: 'High risk behavior detected'
      });
    }

    // 💰 RENT ADJUSTMENT SUGGESTION
    io.to(`owner:${owner_id}`).emit('rent_adjustment', {
      tenant_id,
      new_rent
    });

    return res.json({
      success: true,
      risk_score,
      new_rent
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

module.exports = { riskAnalysis };