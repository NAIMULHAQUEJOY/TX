const { z } = require("zod");

const billSchema = z.object({
  tenant_id: z.string().uuid(),
  amount: z.number().positive(),
  bill_type: z.enum(["RENT", "ELECTRIC", "GAS", "SERVICE"])
});

module.exports = { billSchema };