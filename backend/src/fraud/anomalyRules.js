const isAnomaly = (payment) => {

  if (payment.amount_paid > 1000000) {
    return true;
  }

  if (!payment.transaction_ref) {
    return true;
  }

  return false;
};

module.exports = {
  isAnomaly
};