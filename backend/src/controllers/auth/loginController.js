const bcrypt = require('bcryptjs');
const pool = require('../../config/db');
const { generateAccessToken, generateRefreshToken } = require('../../utils/generateToken');

const loginController = async (req, res) => {
  try {

    const { email, password } = req.body;

    // 1. Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required"
      });
    }

    // 2. Get user
    const userResult = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const user = userResult.rows[0];

    // 3. Password check
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // 4. Owner approval check
    if (user.role === "OWNER" && user.approval_status !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Owner not approved by admin yet"
      });
    }

    // 5. Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // 6. Replace refresh token (IMPORTANT FIX)
    await pool.query(
      `DELETE FROM refresh_tokens WHERE user_id = $1`,
      [user.user_id]
    );

    await pool.query(
      `INSERT INTO refresh_tokens(user_id, refresh_token)
       VALUES ($1,$2)`,
      [user.user_id, refreshToken]
    );

    // 7. Safe user object
    const { password_hash, ...safeUser } = user;

    return res.json({
      success: true,
      user: safeUser,
      accessToken,
      refreshToken
    });

  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

module.exports = loginController;