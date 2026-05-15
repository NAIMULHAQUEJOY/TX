const http = require("http");
const app = require("./app");
const { initSocket } = require("./sockets");

const server = http.createServer(app);

const io = initSocket(server);

// attach globally
app.set("io", io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log("🚀 TenantX running on port", PORT);
});