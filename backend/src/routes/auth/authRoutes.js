const router = require("express").Router();

// temporary controllers (for now)
router.post("/register", (req, res) => {
  res.json({ success: true, message: "Register working" });
});

router.post("/login", (req, res) => {
  res.json({ success: true, message: "Login working" });
});

module.exports = router;