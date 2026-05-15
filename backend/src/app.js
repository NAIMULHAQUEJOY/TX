// ============================================================
// FILE: src/app.js
// PURPOSE: Express app — middleware + all routes mounted
// ============================================================

require("dotenv").config();

const express      = require("express");
const cors         = require("cors");
const helmet       = require("helmet");
const morgan       = require("morgan");
const compression  = require("compression");
const cookieParser = require("cookie-parser");
const path         = require("path");

const authLimiter  = require("./security/rateLimiter");
const errorHandler = require("./middleware/errorHandler");

// --- Route imports ---
const authRoutes      = require("./routes/auth/authRoutes");
const billingRoutes   = require("./routes/billing/billingRoutes");
const complaintRoutes = require("./routes/complaint/complaintRoutes");
const pdfRoutes       = require("./routes/pdf/pdfRoutes");
const noticeRoutes    = require("./routes/notice/noticeRoutes");
const buildingRoutes  = require("./routes/buildings/buildingRoutes");

const app = express();

// ============================================================
// SECURITY & STANDARD MIDDLEWARE
// ============================================================

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(helmet());
app.use(compression());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ============================================================
// STATIC FILES (serve generated PDFs directly)
// ============================================================
app.use("/pdfs", express.static(path.join(__dirname, "pdfs")));

// ============================================================
// ROUTES
// ============================================================

// Auth — rate limited (10 req / 15 min)
app.use("/api/auth",       authLimiter, authRoutes);

// Core features
app.use("/api/billing",    billingRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/pdfs",       pdfRoutes);
app.use("/api/notices",    noticeRoutes);
app.use("/api/buildings",  buildingRoutes);

// ============================================================
// HEALTH CHECK
// ============================================================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TenantX Backend Running 🚀",
    version: "1.0.0",
  });
});

// ============================================================
// 404 HANDLER
// ============================================================
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ============================================================
// GLOBAL ERROR HANDLER (must be last)
// ============================================================
app.use(errorHandler);

module.exports = app;