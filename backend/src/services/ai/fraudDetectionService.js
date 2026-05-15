const detectFraud = (payments) => {

  const flags = [];

  payments.forEach(p => {

    // 🚨 repeated same transaction amount
    if (p.count_same_amount > 5) {
      flags.push({
        type: 'SUSPICIOUS_PATTERN',
        message: 'Repeated identical payments detected'
      });
    }

    // 🚨 rapid payments
    if (p.frequency < 1) {
      flags.push({
        type: 'RAPID_ACTIVITY',
        message: 'Too many payments in short time'
      });
    }

  });

  return flags;
};

module.exports = { detectFraud };