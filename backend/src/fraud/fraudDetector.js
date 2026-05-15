const pool = require('../config/db');

const detectFraud = async () => {

  const suspiciousPayments = await pool.query(
    `SELECT * FROM payments
     WHERE amount_paid > 500000`
  );

  return suspiciousPayments.rows;
};

module.exports = {
  detectFraud
};