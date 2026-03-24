const Message = require('../models/Message');
const Match = require('../models/Match');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { getIO } = require('../config/socket');

/**
 * Get messages for a match with pagination
 * @route GET /api/chat/messages/:matchId
 */
exports.getMessages = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { matchId } = req.params;
  const { limit = 20, before } = req.query;

  // Verify match exists and user is part of it
  const match = await Match.findById(matchId);

  if (!match) {
    throw ApiError.notFound('Match not found');
  }

  const isUserInMatch = match.users.some(user => 
    user.toString() === userId.toString()
  );

  if (!isUserInMatch) {
    throw ApiError.forbidden('You are not part of this match');
  }

  // Get messages
  const messages = await Message.getMessagesByMatch(matchId, parseInt(limit), before);

  // Mark messages as read
  await Message.markMessagesAsRead(matchId, userId);

  res.json({
    success: true,
    data: { messages: messages.reverse() }, // Return in chronological order
  });
});

/**
 * Send a message (via Socket.io - HTTP endpoint as fallback)
 * @route POST /api/chat/messages/:matchId
 */
exports.sendMessage = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { matchId } = req.params;
  const { content, type = 'text', mediaUrl } = req.body;

  // Verify match exists
  const match = await Match.findById(matchId);

  if (!match) {
    throw ApiError.notFound('Match not found');
  }

  const isUserInMatch = match.users.some(user => 
    user.toString() === userId.toString()
  );

  if (!isUserInMatch) {
    throw ApiError.forbidden('You are not part of this match');
  }

  // Check if match is blocked
  if (match.isBlocked) {
    throw ApiError.forbidden('This match has been blocked');
  }

  // Determine receiver
  const receiverId = match.users.find(id => id.toString() !== userId.toString());

  // Create message
  const message = await Message.create({
    match: matchId,
    sender: userId,
    receiver: receiverId,
    content,
    type,
    mediaUrl,
  });

  // Update match's last message
  await match.updateLastMessage(message._id);

  // Emit real-time message via Socket.io
  try {
    const io = getIO();
    
    // Emit to match room
    io.to(`match:${matchId}`).emit('new_message', {
      _id: message._id,
      match: matchId,
      sender: userId,
      receiver: receiverId,
      content,
      type,
      mediaUrl,
      createdAt: message.createdAt,
    });

    // Also emit to receiver's personal room
    io.to(`user:${receiverId}`).emit('receive_message', {
      matchId,
      message: {
        _id: message._id,
        sender: userId,
        content,
        type,
        createdAt: message.createdAt,
      },
    });
  } catch (error) {
    console.error('Failed to emit socket event:', error);
  }

  res.status(201).json({
    success: true,
    message: 'Message sent successfully',
    data: { message },
  });
});

/**
 * Delete a message
 * @route DELETE /api/chat/messages/:messageId
 */
exports.deleteMessage = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;

  const message = await Message.findById(messageId);

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  // Only sender can delete their message
  if (message.sender.toString() !== userId.toString()) {
    throw ApiError.forbidden('You can only delete your own messages');
  }

  // Soft delete
  await message.delete();

  // Emit deletion event
  try {
    const io = getIO();
    io.to(`match:${message.match}`).emit('message_deleted', {
      messageId,
      matchId: message.match,
    });
  } catch (error) {
    console.error('Failed to emit socket event:', error);
  }

  res.json({
    success: true,
    message: 'Message deleted successfully',
  });
});

/**
 * Mark messages as read
 * @route PUT /api/chat/messages/:matchId/read
 */
exports.markAsRead = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { matchId } = req.params;

  await Message.markMessagesAsRead(matchId, userId);

  // Emit read receipt
  try {
    const io = getIO();
    io.to(`match:${matchId}`).emit('messages_read', {
      userId,
      matchId,
    });
  } catch (error) {
    console.error('Failed to emit socket event:', error);
  }

  res.json({
    success: true,
    message: 'Messages marked as read',
  });
});

/**
 * Search messages
 * @route GET /api/chat/search
 */
exports.searchMessages = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { query, limit = 20 } = req.query;

  if (!query) {
    throw ApiError.badRequest('Search query is required');
  }

  // Get all matches for the user
  const matches = await Match.find({
    users: userId,
    isMatched: true,
    isBlocked: false,
  });

  const matchIds = matches.map(m => m._id);

  // Search messages
  const messages = await Message.find({
    match: { $in: matchIds },
    content: new RegExp(query, 'i'),
    isDeleted: false,
  })
    .populate('match')
    .populate('sender', 'name photos')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: { messages },
  });
});

