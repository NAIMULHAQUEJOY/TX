const socketIO = require("socket.io");
const registerHandlers = require("./handlers");

let io;

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: "*"
    }
  });

  io.on("connection", (socket) => {
    console.log("🔌 Socket connected:", socket.id);

    socket.on("join_room", (room) => {
      socket.join(room);
    });

    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected:", socket.id);
    });
  });

  registerHandlers(io);

  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket not initialized");
  return io;
};

module.exports = {
  initSocket,
  getIO
};