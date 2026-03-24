const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters'],
  },
  type: {
    type: String,
    enum: ['text', 'image', 'gif', 'sticker'],
    default: 'text',
  },
  mediaUrl: {
    type: String,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  readAt: Date,
  isDeleted: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Indexes for efficient queries
messageSchema.index({ match: 1, createdAt: -1 });
messageSchema.index({ sender: 1, receiver: 1 });
messageSchema.index({ createdAt: -1 });

// Static method to get messages for a match with pagination
messageSchema.statics.getMessagesByMatch = async function(matchId, limit = 20, before = null) {
  const query = { match: matchId, isDeleted: false };
  
  if (before) {
    query.createdAt = { $lt: new Date(before) };
  }
  
  return await this.find(query)
    .populate('sender', 'name photos')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to mark messages as read
messageSchema.statics.markMessagesAsRead = async function(matchId, userId) {
  await this.updateMany(
    { match: matchId, receiver: userId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );
};

// Method to soft delete message
messageSchema.methods.delete = async function() {
  this.isDeleted = true;
  this.content = 'This message was deleted';
  await this.save();
};

module.exports = mongoose.model('Message', messageSchema);

