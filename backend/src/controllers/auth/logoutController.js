const pool = require('../../config/db');

const logoutController = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    await pool.query(
      `DELETE FROM refresh_tokens
       WHERE refresh_token=$1`,
      [refreshToken]
    );

    return res.json({
      success: true,
      message: "Logged out successfully"
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Logout failed"
    });
  }
};

module.exports = logoutController;