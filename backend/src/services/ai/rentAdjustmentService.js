const calculateRentAdjustment = (risk_score, base_rent) => {

  let adjusted_rent = base_rent;

  if (risk_score > 80) {
    adjusted_rent += base_rent * 0.10; // +10%
  }

  if (risk_score < 30) {
    adjusted_rent -= base_rent * 0.05; // -5% reward
  }

  return adjusted_rent;
};

module.exports = { calculateRentAdjustment };