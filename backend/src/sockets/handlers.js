const events = require("./events");

module.exports = (io) => {
  io.on("connection", (socket) => {

    // BILL CREATED
    socket.on(events.BILL_CREATED, (data) => {
      io.to(`tenant:${data.tenant_id}`).emit(events.NOTIFICATION, {
        title: "New Bill Generated",
        message: `Your bill of ${data.amount} is ready`
      });
    });

    // PAYMENT RECEIVED
    socket.on(events.PAYMENT_RECEIVED, (data) => {
      io.to("admin").emit(events.ADMIN_STATS_UPDATE, data);

      io.to(`owner:${data.owner_id}`).emit(events.NOTIFICATION, {
        title: "Payment Received",
        message: `Tenant paid ${data.amount}`
      });
    });

    // COMPLAINT
    socket.on(events.COMPLAINT_CREATED, (data) => {
      io.to(`owner:${data.owner_id}`).emit(events.COMPLAINT_CREATED, data);
    });

  });
};