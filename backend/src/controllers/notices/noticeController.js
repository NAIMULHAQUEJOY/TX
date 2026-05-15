// ============================================================
// FILE: src/controllers/notice/noticeController.js
// PURPOSE: Owner posts notices; tenants read them
// ============================================================

const pool = require("../../config/db");

// ----------------------------------------------------------------
// POST /api/notices
// OWNER: Post a notice (to all tenants or a specific one)
// Body: { title, body, audience: "all" | specific tenant_id }
// ----------------------------------------------------------------
const createNotice = async (req, res) => {
  try {
    const owner_id = req.user.user_id;
    const { title, body, audience = "all" } = req.body;

    if (!title || !body) {
      return res.status(400).json({ success: false, message: "title and body required" });
    }

    const result = await pool.query(
      `INSERT INTO notices (owner_id, title, body, audience)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [owner_id, title, body, audience]
    );

    const notice = result.rows[0];

    // Real-time broadcast to all tenants or specific room
    const io = req.app.get("io");
    if (io) {
      if (audience === "all") {
        io.emit("new_notice", { notice, message: `New notice: ${title}` });
      } else {
        io.to(`tenant:${audience}`).emit("new_notice", { notice });
      }
    }

    return res.status(201).json({ success: true, notice });
  } catch (err) {
    console.error("createNotice error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// GET /api/notices
// TENANT: Get all notices relevant to them (unread count too)
// ----------------------------------------------------------------
const getNoticesForTenant = async (req, res) => {
  try {
    const tenant_id = req.user.user_id;

    const result = await pool.query(
      `SELECT n.*,
              CASE WHEN nr.notice_id IS NOT NULL THEN true ELSE false END AS is_read
       FROM notices n
       LEFT JOIN notice_reads nr
         ON nr.notice_id = n.notice_id AND nr.tenant_id = $1
       WHERE n.audience = 'all' OR n.audience = $1
       ORDER BY n.created_at DESC`,
      [tenant_id]
    );

    return res.json({ success: true, notices: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// GET /api/notices/owner
// OWNER: Get all notices they have posted
// ----------------------------------------------------------------
const getOwnerNotices = async (req, res) => {
  try {
    const owner_id = req.user.user_id;

    const result = await pool.query(
      "SELECT * FROM notices WHERE owner_id = $1 ORDER BY created_at DESC",
      [owner_id]
    );

    return res.json({ success: true, notices: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// POST /api/notices/:notice_id/read
// TENANT: Mark a notice as read
// ----------------------------------------------------------------
const markNoticeRead = async (req, res) => {
  try {
    const { notice_id } = req.params;
    const tenant_id = req.user.user_id;

    // Upsert — ignore duplicate read
    await pool.query(
      `INSERT INTO notice_reads (notice_id, tenant_id)
       VALUES ($1, $2)
       ON CONFLICT (notice_id, tenant_id) DO NOTHING`,
      [notice_id, tenant_id]
    );

    return res.json({ success: true, message: "Notice marked as read" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// DELETE /api/notices/:notice_id
// OWNER: Delete their own notice
// ----------------------------------------------------------------
const deleteNotice = async (req, res) => {
  try {
    const { notice_id } = req.params;
    const owner_id = req.user.user_id;

    const result = await pool.query(
      "DELETE FROM notices WHERE notice_id = $1 AND owner_id = $2 RETURNING notice_id",
      [notice_id, owner_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Notice not found or not yours" });
    }

    return res.json({ success: true, message: "Notice deleted" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createNotice,
  getNoticesForTenant,
  getOwnerNotices,
  markNoticeRead,
  deleteNotice,
};