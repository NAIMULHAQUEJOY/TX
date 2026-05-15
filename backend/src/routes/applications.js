const router = require("express").Router();

const tenantApplicationController = require("../controllers/applications/tenantApplicationController");

// MUST be a function
router.post("/tenant-apply", tenantApplicationController);

module.exports = router;