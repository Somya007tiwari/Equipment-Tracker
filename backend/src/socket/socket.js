const { Server } = require('socket.io');
const { verifyJwtToken } = require('../middleware/authMiddleware');

let ioInstance = null;

function initSocket(httpServer) {
  const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
    : '*';

  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    },
  });

  // Verify the JWT during handshake so unauthenticated clients cannot subscribe
  ioInstance.use((socket, next) => {
    const authToken = socket.handshake.auth?.token;
    const headerAuth = socket.handshake.headers?.authorization;
    const bearerToken =
      typeof headerAuth === 'string' && headerAuth.startsWith('Bearer ')
        ? headerAuth.slice(7).trim()
        : '';

    const token =
      typeof authToken === 'string' && authToken.trim() ? authToken.trim() : bearerToken;

    if (!token) {
      return next(new Error('Authentication token is required'));
    }

    try {
      socket.user = verifyJwtToken(token);
      return next();
    } catch (error) {
      return next(new Error('Invalid or expired token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} (${socket.user.email})`);

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return ioInstance;
}

function emitEquipmentEvent(eventName, payload) {
  if (!ioInstance) {
    return;
  }
  ioInstance.emit(eventName, payload);
}

module.exports = {
  initSocket,
  emitEquipmentEvent,
};
