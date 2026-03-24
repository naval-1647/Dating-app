const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: [
      'match',
      'message',
      'like',
      'superlike',
      'profile_view',
      'system',
      'verification',
    ],
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  data: {
    matchId: mongoose.Schema.Types.ObjectId,
    messageId: mongoose.Schema.Types.ObjectId,
    userId: mongoose.Schema.Types.ObjectId,
    action: String,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  readAt: Date,
  imageUrl: String,
}, {
  timestamps: true,
});

// Indexes for efficient queries
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

// Static method to get notifications for a user with pagination
notificationSchema.statics.getUserNotifications = async function(userId, limit = 20, before = null) {
  const query = { recipient: userId };
  
  if (before) {
    query.createdAt = { $lt: new Date(before) };
  }
  
  return await this.find(query)
    .populate('data.userId', 'name photos')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to mark all notifications as read
notificationSchema.statics.markAllAsRead = async function(userId) {
  await this.updateMany(
    { recipient: userId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );
};

// Static method to get unread count
notificationSchema.statics.getUnreadCount = async function(userId) {
  return await this.countDocuments({ recipient: userId, isRead: false });
};

module.exports = mongoose.model('Notification', notificationSchema);
