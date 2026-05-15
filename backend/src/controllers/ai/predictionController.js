const predictionController = (req, res) => {
  const io = req.app.get("io");

  const {
    tenant_id,
    owner_id,
    risk_score = 0,
    new_rent = 0
  } = req.body;

  // AI risk alert
  io.to("admin").emit("ai_risk_alert", {
    tenant_id,
    risk_score
  });

  // Fraud alert
  if (risk_score > 80) {
    io.to("admin").emit("fraud_alert", {
      tenant_id,
      message: "High risk detected"
    });
  }

  // Rent adjustment suggestion
  io.to(`owner:${owner_id}`).emit("rent_adjustment", {
    tenant_id,
    new_rent
  });

  return res.json({
    success: true,
    message: "AI analysis completed",
    risk_score,
    new_rent
  });
};

module.exports = { predictionController };