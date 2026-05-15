const socketIO = require('socket.io');

const initializeSocket = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: '*'
    }
  });

  io.on('connection', (socket) => {

    console.log('Socket Connected:', socket.id);

    // =========================
    // JOIN ROOMS
    // =========================
    socket.on('join', ({ userId, role }) => {

      if (role === 'tenant') {
        socket.join(`tenant:${userId}`);
      }

      if (role === 'owner') {
        socket.join(`owner:${userId}`);
      }

      if (role === 'admin') {
        socket.join('admin');
      }

    });

    // =========================
    // DISCONNECT
    // =========================
    socket.on('disconnect', () => {
      console.log('Socket Disconnected:', socket.id);
    });

  });

  return io;
};

module.exports = initializeSocket;