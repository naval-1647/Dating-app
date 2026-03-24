const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;

// Store online users
const onlineUsers = new Map(); // userId -> socketId

const initializeSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: process.env.SOCKET_CORS_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Authentication middleware for Socket.io
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (error) {
      console.error('Socket authentication error:', error.message);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.userId}`);

    // Add user to online users
    onlineUsers.set(socket.userId, socket.id);

    // Update user's online status in database
    await User.findByIdAndUpdate(socket.userId, { isOnline: true });

    // Broadcast user's online status to their matches
    socket.broadcast.emit('user_online', { userId: socket.userId });

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Handle joining a match room for chat
    socket.on('join_match', (matchId) => {
      socket.join(`match:${matchId}`);
      console.log(`User ${socket.userId} joined match room: ${matchId}`);
    });

    // Handle leaving a match room
    socket.on('leave_match', (matchId) => {
      socket.leave(`match:${matchId}`);
      console.log(`User ${socket.userId} left match room: ${matchId}`);
    });

    // Handle typing indicator
    socket.on('typing', ({ matchId, isTyping }) => {
      socket.to(`match:${matchId}`).emit('user_typing', {
        userId: socket.userId,
        isTyping,
      });
    });

    // Handle message read receipt
    socket.on('message_read', ({ matchId, messageId }) => {
      socket.to(`match:${matchId}`).emit('messages_read', {
        userId: socket.userId,
        messageId,
      });
    });

    // Handle disconnection
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.userId}`);
      
      onlineUsers.delete(socket.userId);
      
      // Update user's online status
      await User.findByIdAndUpdate(socket.userId, { isOnline: false });
      
      // Broadcast user's offline status
      socket.broadcast.emit('user_offline', { userId: socket.userId });
    });
  });

  return io;
};

// Get IO instance
const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized. Call initializeSocket first.');
  }
  return io;
};

// Check if user is online
const isUserOnline = (userId) => {
  return onlineUsers.has(userId);
};

// Get socket ID of a user
const getUserSocketId = (userId) => {
  return onlineUsers.get(userId);
};

module.exports = {
  initializeSocket,
  getIO,
  isUserOnline,
  getUserSocketId,
};
