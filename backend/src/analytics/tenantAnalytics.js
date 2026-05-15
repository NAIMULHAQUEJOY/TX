const pool = require("../config/db");

const getTenantRetention = async () => {
  return await pool.query(
    `SELECT COUNT(*) FILTER (WHERE status='active') as active_tenants,
            COUNT(*) as total_tenants
     FROM tenants`
  );
};

module.exports = { getTenantRetention };