// ============================================================
// FILE: src/controllers/complaint/complaintController.js
// PURPOSE: Tenant submits complaints; owner views and responds
// ============================================================

const pool = require("../../config/db");

// ----------------------------------------------------------------
// POST /api/complaints
// TENANT: Submit a new complaint
// ----------------------------------------------------------------
const createComplaint = async (req, res) => {
  try {
    const { title, description, owner_id } = req.body;
    const tenant_id = req.user.user_id;

    if (!title || !description || !owner_id) {
      return res.status(400).json({
        success: false,
        message: "title, description and owner_id are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO complaints
         (tenant_id, owner_id, title, description, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING *`,
      [tenant_id, owner_id, title, description]
    );

    const complaint = result.rows[0];

    // Real-time: push complaint to owner's dashboard
    const io = req.app.get("io");
    if (io) {
      io.to(`owner:${owner_id}`).emit("complaint_created", {
        complaint,
        message: `New complaint: ${title}`,
      });
    }

    return res.status(201).json({ success: true, complaint });
  } catch (err) {
    console.error("createComplaint error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// GET /api/complaints/mine
// TENANT: Get all their own complaints
// ----------------------------------------------------------------
const getMyComplaints = async (req, res) => {
  try {
    const tenant_id = req.user.user_id;

    const result = await pool.query(
      `SELECT c.*, u.full_name AS owner_name
       FROM complaints c
       JOIN users u ON c.owner_id = u.user_id
       WHERE c.tenant_id = $1
       ORDER BY c.created_at DESC`,
      [tenant_id]
    );

    return res.json({ success: true, complaints: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// GET /api/complaints/inbox
// OWNER: Get all complaints directed at them
// ----------------------------------------------------------------
const getOwnerInbox = async (req, res) => {
  try {
    const owner_id = req.user.user_id;

    const result = await pool.query(
      `SELECT c.*, u.full_name AS tenant_name, u.email AS tenant_email, u.phone AS tenant_phone
       FROM complaints c
       JOIN users u ON c.tenant_id = u.user_id
       WHERE c.owner_id = $1
       ORDER BY c.created_at DESC`,
      [owner_id]
    );

    return res.json({ success: true, complaints: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// PATCH /api/complaints/:complaint_id/respond
// OWNER: Accept + schedule visit OR decline with reason
// Body: { action: "accept" | "decline", response_message, scheduled_visit }
// ----------------------------------------------------------------
const respondToComplaint = async (req, res) => {
  try {
    const { complaint_id } = req.params;
    const owner_id = req.user.user_id;
    const { action, response_message, scheduled_visit } = req.body;

    if (!action || !["accept", "decline"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "action must be 'accept' or 'decline'",
      });
    }

    // Confirm complaint belongs to this owner
    const check = await pool.query(
      "SELECT * FROM complaints WHERE complaint_id = $1 AND owner_id = $2",
      [complaint_id, owner_id]
    );
    if (check.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    let newStatus;
    if (action === "accept") {
      newStatus = scheduled_visit ? "scheduled" : "accepted";
    } else {
      newStatus = "declined";
    }

    const result = await pool.query(
      `UPDATE complaints
       SET status = $1,
           owner_response = $2,
           scheduled_visit = $3,
           updated_at = NOW()
       WHERE complaint_id = $4
       RETURNING *`,
      [
        newStatus,
        response_message || null,
        scheduled_visit || null,
        complaint_id,
      ]
    );

    const updated = result.rows[0];

    // Real-time: notify tenant of owner's response
    const io = req.app.get("io");
    if (io) {
      io.to(`tenant:${updated.tenant_id}`).emit("complaint_updated", {
        complaint: updated,
        message:
          action === "accept"
            ? `Your complaint has been accepted${scheduled_visit ? `. Visit scheduled: ${scheduled_visit}` : ""}`
            : `Your complaint was declined: ${response_message}`,
      });
    }

    return res.json({ success: true, complaint: updated });
  } catch (err) {
    console.error("respondToComplaint error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// GET /api/complaints/:complaint_id
// Get single complaint (tenant sees own; owner sees theirs)
// ----------------------------------------------------------------
const getComplaintById = async (req, res) => {
  try {
    const { complaint_id } = req.params;
    const { user_id, role } = req.user;

    const result = await pool.query(
      "SELECT * FROM complaints WHERE complaint_id = $1",
      [complaint_id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    const complaint = result.rows[0];

    // Access check
    if (
      role === "TENANT" && complaint.tenant_id !== user_id &&
      role === "OWNER"  && complaint.owner_id  !== user_id
    ) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    return res.json({ success: true, complaint });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getOwnerInbox,
  respondToComplaint,
  getComplaintById,
};