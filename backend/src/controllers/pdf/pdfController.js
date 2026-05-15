// ============================================================
// FILE: src/controllers/pdf/pdfController.js
// PURPOSE: Generate PDFs and push to tenant dashboard via DB
// ============================================================

const pool = require("../../config/db");
const {
  generateRentReceiptPDF,
  generateBillInvoicePDF,
} = require("../../services/pdf/pdfGenerator");

// ----------------------------------------------------------------
// POST /api/pdfs/receipt
// Generate rent receipt PDF after payment — auto-saved to tenant dashboard
// Body: { payment_id, tenant_id }
// ----------------------------------------------------------------
const generateReceiptPDF = async (req, res) => {
  try {
    const { payment_id, tenant_id } = req.body;

    if (!payment_id || !tenant_id) {
      return res.status(400).json({ success: false, message: "payment_id and tenant_id required" });
    }

    // Fetch payment + bill + tenant info
    const result = await pool.query(
      `SELECT p.*, b.bill_type, b.month, b.year, b.amount AS bill_amount,
              u.full_name AS tenant_name
       FROM payments p
       JOIN bills b ON p.bill_id = b.bill_id
       JOIN users u ON p.tenant_id = u.user_id
       WHERE p.payment_id = $1 AND p.tenant_id = $2`,
      [payment_id, tenant_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    const data = result.rows[0];

    // Generate PDF file
    const { fileUrl, fileName } = await generateRentReceiptPDF({
      receipt_no:     payment_id,
      tenant_name:    data.tenant_name,
      amount:         data.amount_paid,
      month:          data.month,
      year:           data.year,
      payment_date:   data.payment_date,
      payment_method: data.payment_method,
    });

    // Save PDF record to DB — this IS the push to tenant dashboard
    const pdfRecord = await pool.query(
      `INSERT INTO pdfs
         (tenant_id, payment_id, pdf_type, file_url, file_name, sent_to_dashboard)
       VALUES ($1, $2, 'RECEIPT', $3, $4, true)
       RETURNING *`,
      [tenant_id, payment_id, fileUrl, fileName]
    );

    // Real-time: tell tenant their PDF is ready
    const io = req.app.get("io");
    if (io) {
      io.to(`tenant:${tenant_id}`).emit("pdf_ready", {
        pdf: pdfRecord.rows[0],
        message: "Your rent receipt is ready. Check your PDF center.",
      });
    }

    return res.status(201).json({ success: true, pdf: pdfRecord.rows[0] });
  } catch (err) {
    console.error("generateReceiptPDF error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// POST /api/pdfs/invoice
// Generate invoice PDF for a bill
// Body: { bill_id, tenant_id }
// ----------------------------------------------------------------
const generateInvoicePDF = async (req, res) => {
  try {
    const { bill_id, tenant_id } = req.body;

    if (!bill_id || !tenant_id) {
      return res.status(400).json({ success: false, message: "bill_id and tenant_id required" });
    }

    const result = await pool.query(
      `SELECT b.*, u.full_name AS tenant_name
       FROM bills b
       JOIN users u ON b.tenant_id = u.user_id
       WHERE b.bill_id = $1 AND b.tenant_id = $2`,
      [bill_id, tenant_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Bill not found" });
    }

    const data = result.rows[0];

    const { fileUrl, fileName } = await generateBillInvoicePDF({
      bill_id:      bill_id,
      tenant_name:  data.tenant_name,
      bill_type:    data.bill_type,
      month:        data.month,
      year:         data.year,
      amount:       data.amount,
      previous_due: data.previous_due,
      late_fee:     data.late_fee,
      total_amount: data.total_amount,
      due_date:     data.due_date,
    });

    const pdfRecord = await pool.query(
      `INSERT INTO pdfs
         (tenant_id, bill_id, pdf_type, file_url, file_name, sent_to_dashboard)
       VALUES ($1, $2, 'INVOICE', $3, $4, true)
       RETURNING *`,
      [tenant_id, bill_id, fileUrl, fileName]
    );

    const io = req.app.get("io");
    if (io) {
      io.to(`tenant:${tenant_id}`).emit("pdf_ready", {
        pdf: pdfRecord.rows[0],
        message: "Your invoice is ready. Check your PDF center.",
      });
    }

    return res.status(201).json({ success: true, pdf: pdfRecord.rows[0] });
  } catch (err) {
    console.error("generateInvoicePDF error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// GET /api/pdfs/my
// TENANT: Get all PDFs sent to their dashboard
// ----------------------------------------------------------------
const getMyPdfs = async (req, res) => {
  try {
    const tenant_id = req.user.user_id;

    const result = await pool.query(
      `SELECT * FROM pdfs
       WHERE tenant_id = $1 AND sent_to_dashboard = true
       ORDER BY generated_at DESC`,
      [tenant_id]
    );

    return res.json({ success: true, pdfs: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------------------
// GET /api/pdfs/tenant/:tenant_id
// OWNER/ADMIN: Get all PDFs for a specific tenant
// ----------------------------------------------------------------
const getTenantPdfs = async (req, res) => {
  try {
    const { tenant_id } = req.params;

    const result = await pool.query(
      "SELECT * FROM pdfs WHERE tenant_id = $1 ORDER BY generated_at DESC",
      [tenant_id]
    );

    return res.json({ success: true, pdfs: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  generateReceiptPDF,
  generateInvoicePDF,
  getMyPdfs,
  getTenantPdfs,
};