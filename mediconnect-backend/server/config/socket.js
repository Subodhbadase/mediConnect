const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Auth middleware for socket
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} [user: ${socket.userId}]`);

    // Join personal room
    socket.join(`user:${socket.userId}`);

    // ─── Chat Events ──────────────────────────────────────────
    socket.on('chat:join', ({ appointmentId }) => {
      socket.join(`chat:${appointmentId}`);
    });

    socket.on('chat:message', ({ appointmentId, message }) => {
      io.to(`chat:${appointmentId}`).emit('chat:message', {
        ...message,
        timestamp: new Date(),
      });
    });

    socket.on('chat:typing', ({ appointmentId, isTyping }) => {
      socket.to(`chat:${appointmentId}`).emit('chat:typing', {
        userId: socket.userId,
        isTyping,
      });
    });

    // ─── Video Call Signaling ─────────────────────────────────
    socket.on('video:join-room', ({ roomId }) => {
      socket.join(`video:${roomId}`);
      socket.to(`video:${roomId}`).emit('video:user-connected', { userId: socket.userId });
      logger.info(`User ${socket.userId} joined video room ${roomId}`);
    });

    socket.on('video:offer', ({ roomId, offer, targetUserId }) => {
      socket.to(`video:${roomId}`).emit('video:offer', { offer, fromUserId: socket.userId });
    });

    socket.on('video:answer', ({ roomId, answer }) => {
      socket.to(`video:${roomId}`).emit('video:answer', { answer, fromUserId: socket.userId });
    });

    socket.on('video:ice-candidate', ({ roomId, candidate }) => {
      socket.to(`video:${roomId}`).emit('video:ice-candidate', { candidate, fromUserId: socket.userId });
    });

    socket.on('video:leave', ({ roomId }) => {
      socket.to(`video:${roomId}`).emit('video:user-disconnected', { userId: socket.userId });
      socket.leave(`video:${roomId}`);
    });

    socket.on('video:toggle-audio', ({ roomId, muted }) => {
      socket.to(`video:${roomId}`).emit('video:audio-toggled', { userId: socket.userId, muted });
    });

    socket.on('video:toggle-video', ({ roomId, disabled }) => {
      socket.to(`video:${roomId}`).emit('video:video-toggled', { userId: socket.userId, disabled });
    });

    // ─── Notifications ────────────────────────────────────────
    socket.on('notification:read', ({ notificationId }) => {
      // Handled via REST but can broadcast to other tabs
      socket.to(`user:${socket.userId}`).emit('notification:read', { notificationId });
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };
