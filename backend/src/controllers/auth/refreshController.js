const jwt = require('jsonwebtoken');
const pool = require('../../config/db');
const { generateAccessToken } = require('../../utils/generateToken');

const refreshController = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: "No refresh token" });
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);

    const stored = await pool.query(
      `SELECT * FROM refresh_tokens
       WHERE user_id=$1 AND refresh_token=$2`,
      [decoded.user_id, refreshToken]
    );

    if (stored.rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const user = await pool.query(
      "SELECT * FROM users WHERE user_id=$1",
      [decoded.user_id]
    );

    const accessToken = generateAccessToken(user.rows[0]);

    return res.json({ accessToken });

  } catch (err) {
    return res.status(403).json({ message: "Token expired" });
  }
};

module.exports = refreshController;