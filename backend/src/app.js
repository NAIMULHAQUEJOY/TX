// =============================================
// TenantX Backend
// Company: Netherline Innovations
// File: app.js
// =============================================

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const cookieParser = require("cookie-parser");

const authLimiter = require("./security/rateLimiter");

const app = express();

// =============================================
// SECURITY MIDDLEWARE
// =============================================

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(helmet());

app.use(compression());

app.use(morgan("dev"));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// =============================================
// STATIC FILES
// =============================================

app.use("/uploads", express.static("src/uploads"));

app.use("/pdfs", express.static("src/pdfs"));

// =============================================
// IMPORT ROUTES
// =============================================

const applicationRoutes = require("./routes/applications");

const authRoutes = require("./routes/auth/authRoutes");

const buildingRoutes = require("./routes/buildings/buildingRoutes");

const billingRoutes = require("./routes/billing");

// =============================================
// DEBUG CHECKS
// =============================================

console.log("applications:", typeof applicationRoutes);

console.log("auth:", typeof authRoutes);

console.log("buildings:", typeof buildingRoutes);

console.log("billing:", typeof billingRoutes);

// =============================================
// API ROUTES
// =============================================

app.use("/api/applications", applicationRoutes);

app.use("/api/auth", authLimiter, authRoutes);

app.use("/api/buildings", buildingRoutes);

app.use("/api/billing", billingRoutes);

// =============================================
// HEALTH CHECK
// =============================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TenantX Backend Running 🚀",
  });
});

// =============================================
// 404 HANDLER
// =============================================

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Route Not Found",
  });
});

// =============================================
// GLOBAL ERROR HANDLER
// =============================================

app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err);

  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

module.exports = app;