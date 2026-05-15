// =============================================
// Product: TenantX
// Company: Netherline Innovations
// File: src/controllers/auth/profileController.js
// =============================================

const pool = require('../../config/db');

const getProfileController = async (req, res) => {
  try {
    const { user_id } = req.user;

    const result = await pool.query(
      `SELECT user_id, full_name, email, phone, role,
              is_verified, is_approved, created_at
       FROM users WHERE user_id = $1`,
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
};

const updateProfileController = async (req, res) => {
  try {
    const { user_id } = req.user;
    const { full_name, phone } = req.body;

    const result = await pool.query(
      `UPDATE users SET full_name = $1, phone = $2
       WHERE user_id = $3
       RETURNING user_id, full_name, email, phone, role, is_verified, is_approved, created_at`,
      [full_name, phone, user_id]
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

module.exports = { getProfileController, updateProfileController };