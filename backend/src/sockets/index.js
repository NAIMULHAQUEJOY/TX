// ============================================================
// FILE: src/sockets/index.js
// PURPOSE: Initialize Socket.IO and handle all real-time rooms
//          REPLACES the duplicate socket.js at root
// ROOMS:
//   tenant:<user_id>  — for a specific tenant
//   owner:<user_id>   — for a specific owner
//   admin             — for admins
// ============================================================

const socketIO = require("socket.io");

let io;

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      // Use FRONTEND_URL from .env for security — not wildcard
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Client sends { role: "tenant"|"owner"|"admin", user_id: "uuid" }
    socket.on("join_room", ({ role, user_id }) => {
      if (!role || !user_id) return;

      const r = role.toLowerCase();

      if (r === "tenant") {
        socket.join(`tenant:${user_id}`);
        console.log(`   ↳ Joined room tenant:${user_id}`);
      }

      if (r === "owner") {
        socket.join(`owner:${user_id}`);
        console.log(`   ↳ Joined room owner:${user_id}`);
      }

      if (r === "admin") {
        socket.join("admin");
        console.log(`   ↳ Joined room admin`);
      }
    });

    socket.on("disconnect", () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

// Access io instance anywhere in the app
const getIO = () => {
  if (!io) throw new Error("Socket.IO not initialized. Call initSocket first.");
  return io;
};

module.exports = { initSocket, getIO };