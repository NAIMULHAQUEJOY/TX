const pool = require("../config/db");

const getOccupancyRate = async () => {
  return await pool.query(
    `SELECT
      COUNT(CASE WHEN status='occupied' THEN 1 END)*100.0/COUNT(*) as occupancy_rate
     FROM flats`
  );
};

module.exports = { getOccupancyRate };