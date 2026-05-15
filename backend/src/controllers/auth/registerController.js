const bcrypt = require('bcryptjs');
const pool = require('../../config/db');
const { generateAccessToken, generateRefreshToken } = require('../../utils/generateToken');

const registerController = async (req, res) => {
  try {
    const { full_name, email, password, phone, role } = req.body;

    // check existing user
    const existing = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await pool.query(
      `INSERT INTO users
      (full_name, email, password_hash, phone, role, approval_status, must_change_password)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *`,
      [
        full_name,
        email,
        hashedPassword,
        phone,
        role,
        role === "OWNER" ? "pending" : "approved",
        true
      ]
    );

    const user = newUser.rows[0];

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await pool.query(
      `INSERT INTO refresh_tokens(user_id, refresh_token)
       VALUES ($1,$2)`,
      [user.user_id, refreshToken]
    );

    return res.status(201).json({
      success: true,
      user,
      accessToken,
      refreshToken
    });

  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

module.exports = registerController;