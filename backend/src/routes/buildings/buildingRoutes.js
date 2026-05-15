const express = require("express");
const router = express.Router();

// Controllers (you can expand later)
const createBuilding = (req, res) => {
  return res.json({
    success: true,
    message: "Building created successfully"
  });
};

const getBuildings = (req, res) => {
  return res.json({
    success: true,
    message: "Buildings fetched successfully"
  });
};

// Routes
router.post("/create", createBuilding);
router.get("/", getBuildings);

module.exports = router;