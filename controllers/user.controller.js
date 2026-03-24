const User = require('../models/User');
const Profile = require('../models/Profile');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

/**
 * Get current user
 * @route GET /api/users/me
 */
exports.getCurrentUser = catchAsync(async (req, res) => {
  const user = req.user;

  res.json({
    success: true,
    data: { user },
  });
});

/**
 * Get user by ID
 * @route GET /api/users/:userId
 */
exports.getUserById = catchAsync(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId).select('-password');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  res.json({
    success: true,
    data: { user },
  });
});

/**
 * Update current user
 * @route PUT /api/users/me
 */
exports.updateCurrentUser = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { email, phone } = req.body;

  // Check if email or phone already exists (if being updated)
  if (email || phone) {
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
      _id: { $ne: userId },
    });

    if (existingUser) {
      throw ApiError.conflict('Email or phone already in use');
    }
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { email, phone },
    { new: true, runValidators: true }
  ).select('-password');

  res.json({
    success: true,
    message: 'User updated successfully',
    data: { user },
  });
});

/**
 * Delete current user account
 * @route DELETE /api/users/me
 */
exports.deleteCurrentUser = catchAsync(async (req, res) => {
  const userId = req.user._id;

  // Delete user's profile
  await Profile.findOneAndDelete({ user: userId });

  // Delete user
  await User.findByIdAndDelete(userId);

  res.json({
    success: true,
    message: 'Account deleted successfully',
  });
});

/**
 * Search users
 * @route GET /api/users/search
 */
exports.searchUsers = catchAsync(async (req, res) => {
  const { query, limit = 10 } = req.query;

  if (!query) {
    throw ApiError.badRequest('Search query is required');
  }

  const users = await User.find({
    $or: [
      { email: new RegExp(query, 'i') },
      { phone: new RegExp(query, 'i') },
    ],
  })
    .select('-password')
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: { users },
  });
});
