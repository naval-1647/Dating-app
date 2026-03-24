const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  }],
  isMatched: {
    type: Boolean,
    default: true,
  },
  isBlocked: {
    type: Boolean,
    default: false,
  },
  blockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
  },
  lastMessageAt: Date,
}, {
  timestamps: true,
});

// Compound index for efficient queries
matchSchema.index({ users: 1 });
matchSchema.index({ createdAt: -1 });
matchSchema.index({ lastMessageAt: -1 });

// Static method to find a match between two users
matchSchema.statics.findMatch = async function(user1Id, user2Id) {
  return await this.findOne({
    users: { $all: [user1Id, user2Id] },
    isMatched: true,
    isBlocked: false,
  });
};

// Static method to get all matches for a user
matchSchema.statics.getUserMatches = async function(userId) {
  return await this.find({
    users: userId,
    isMatched: true,
    isBlocked: false,
  })
    .populate('users', 'name email')
    .populate('lastMessage')
    .sort({ lastMessageAt: -1, createdAt: -1 });
};

// Method to update last message
matchSchema.methods.updateLastMessage = async function(messageId) {
  this.lastMessage = messageId;
  this.lastMessageAt = new Date();
  await this.save();
};

module.exports = mongoose.model('Match', matchSchema);
