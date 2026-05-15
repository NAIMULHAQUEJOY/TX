const { getIO } = require("./index");
const events = require("./events");

const emitBillCreated = (data) => {
  const io = getIO();

  io.to(`tenant:${data.tenant_id}`).emit(events.BILL_CREATED, data);
};

const emitPaymentReceived = (data) => {
  const io = getIO();

  io.to("admin").emit(events.ADMIN_STATS_UPDATE, data);

  io.to(`owner:${data.owner_id}`).emit(events.PAYMENT_RECEIVED, data);
};

const emitComplaint = (data) => {
  const io = getIO();

  io.to(`owner:${data.owner_id}`).emit(events.COMPLAINT_CREATED, data);
};

module.exports = {
  emitBillCreated,
  emitPaymentReceived,
  emitComplaint
};