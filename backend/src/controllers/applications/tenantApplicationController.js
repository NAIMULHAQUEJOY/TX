const tenantApplicationController = (req, res) => {
  return res.json({
    success: true,
    message: "Tenant Application Working"
  });
};

module.exports = tenantApplicationController;