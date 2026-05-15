const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// IMPORT ROUTES SAFELY
const applicationRoutes = require("./routes/applications");
const authRoutes = require("./routes/auth/authRoutes");
const buildingRoutes = require("./routes/buildings/buildingRoutes");
const billingRoutes = require("./routes/billing");

// VALIDATION CHECK (DEBUG SAFETY)
console.log("applications:", typeof applicationRoutes);
console.log("auth:", typeof authRoutes);
console.log("buildings:", typeof buildingRoutes);
console.log("billing:", typeof billingRoutes);

// ROUTES
app.use("/api/applications", applicationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/buildings", buildingRoutes);
app.use("/api/billing", billingRoutes);

// Health Check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TenantX Backend Running 🚀"
  });
});

module.exports = app;