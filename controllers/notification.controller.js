const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

/**
 * Get all notifications for current user
 * @route GET /api/notifications
 */
exports.getNotifications = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 20, before, unreadOnly } = req.query;

  const query = { recipient: userId };

  if (before) {
    query.createdAt = { $lt: new Date(before) };
  }

  if (unreadOnly === 'true') {
    query.isRead = false;
  }

  const notifications = await Notification.getUserNotifications(
    userId, 
    parseInt(limit), 
    before
  );

  const total = await Notification.countDocuments(query);

  res.json({
    success: true,
    data: {
      notifications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    },
  });
});

/**
 * Get unread notification count
 * @route GET /api/notifications/unread-count
 */
exports.getUnreadCount = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const count = await Notification.getUnreadCount(userId);

  res.json({
    success: true,
    data: { count },
  });
});

/**
 * Mark notification as read
 * @route PUT /api/notifications/:id/read
 */
exports.markAsRead = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { notificationId } = req.params;

  const notification = await Notification.findOne({
    _id: notificationId,
    recipient: userId,
  });

  if (!notification) {
    throw ApiError.notFound('Notification not found');
  }

  notification.isRead = true;
  notification.readAt = new Date();
  await notification.save();

  res.json({
    success: true,
    message: 'Notification marked as read',
  });
});

/**
 * Mark all notifications as read
 * @route PUT /api/notifications/read-all
 */
exports.markAllAsRead = catchAsync(async (req, res) => {
  const userId = req.user._id;

  await Notification.markAllAsRead(userId);

  res.json({
    success: true,
    message: 'All notifications marked as read',
  });
});

/**
 * Delete a notification
 * @route DELETE /api/notifications/:id
 */
exports.deleteNotification = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { notificationId } = req.params;

  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient: userId,
  });

  if (!notification) {
    throw ApiError.notFound('Notification not found');
  }

  res.json({
    success: true,
    message: 'Notification deleted successfully',
  });
});

/**
 * Delete all read notifications
 * @route DELETE /api/notifications/read
 */
exports.deleteReadNotifications = catchAsync(async (req, res) => {
  const userId = req.user._id;

  await Notification.deleteMany({
    recipient: userId,
    isRead: true,
  });

  res.json({
    success: true,
    message: 'Read notifications deleted',
  });
});
