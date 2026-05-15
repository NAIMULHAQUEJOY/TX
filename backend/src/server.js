// ============================================================
// FILE: src/server.js
// PURPOSE: HTTP server entry point — starts express + socket.io
//          + all background cron jobs
// ============================================================

require("dotenv").config();

const http = require("http");
const app  = require("./app");

const { initSocket }      = require("./sockets/index");
const { startHeartbeat }  = require("./jobs/heartbeat");
const { startBillingCron } = require("./jobs/billingCron");
const { startOverdueCron } = require("./jobs/overdueCron");

// Create HTTP server (required for socket.io)
const server = http.createServer(app);

// Initialize Socket.IO and attach to app
const io = initSocket(server);
app.set("io", io);

// ============================================================
// START ALL CRON JOBS
// ============================================================
startHeartbeat();   // Every 5 min — keeps Neon free tier alive
startBillingCron(); // 1st of every month — auto-generate rent bills
startOverdueCron(); // Daily midnight — apply late fees

// ============================================================
// START SERVER
// ============================================================
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`\n🚀 TenantX running on http://localhost:${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || "development"}`);
  console.log(`   Database    : Neon PostgreSQL`);
  console.log(`   Socket.IO   : enabled\n`);
});