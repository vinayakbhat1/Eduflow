const { Server } = require('socket.io');
const { env } = require('../config/env');
const { userFromToken } = require('../middleware/auth');

// Sockets are PUSH-ONLY (server -> client). All writes go through authenticated REST,
// so there is exactly one validated path that changes data.
function initSocket(httpServer) {
  const io = new Server(httpServer, { cors: { origin: env.clientOrigin } });

  io.use(async (socket, next) => {
    try {
      socket.user = await userFromToken(socket.handshake.auth && socket.handshake.auth.token);
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`role:${socket.user.role}`);
    socket.join(`user:${socket.user._id}`);
  });

  return io;
}

// Controllers call this; it is a no-op when no io is attached (e.g. in tests).
function emitToRole(app, role, event, payload) {
  const io = app.get('io');
  if (io) io.to(`role:${role}`).emit(event, payload);
}

module.exports = { initSocket, emitToRole };
