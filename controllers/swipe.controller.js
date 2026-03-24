const Swipe = require('../models/Swipe');
const Profile = require('../models/Profile');
const Match = require('../models/Match');
const User = require('../models/User');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { getIO, isUserOnline } = require('../config/socket');
const { sendMatchNotificationEmail } = require('../utils/emailService');

/**
 * Get suggested profiles to swipe
 * @route GET /api/swipe/suggestions
 */
exports.getSuggestions = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 20, gender, minAge, maxAge, distance } = req.query;

  // Get current user's profile for preferences
  const currentUserProfile = await Profile.findOne({ user: userId });

  if (!currentUserProfile) {
    throw ApiError.notFound('Please create your profile first');
  }

  // Get IDs of users already swiped
  const swipedUsers = await Swipe.find({ userWhoSwiped: userId }).distinct('userWhoWasSwiped');
  swipedUsers.push(userId.toString()); // Exclude self

  // Build query
  const query = {
    user: { $nin: swipedUsers },
    isProfileComplete: true,
  };

  // Apply gender filter based on preference
  if (gender || currentUserProfile.lookingFor) {
    const preferredGender = gender || currentUserProfile.lookingFor;
    if (preferredGender !== 'everyone') {
      query.gender = preferredGender;
    }
  }

  // Apply age filter
  if (minAge || maxAge || currentUserProfile.ageRangePreference) {
    const ageQuery = {};
    if (minAge) ageQuery.$gte = parseInt(minAge);
    if (maxAge) ageQuery.$lte = parseInt(maxAge);
    
    if (!minAge && !maxAge && currentUserProfile.ageRangePreference) {
      if (currentUserProfile.ageRangePreference.min) ageQuery.$gte = currentUserProfile.ageRangePreference.min;
      if (currentUserProfile.ageRangePreference.max) ageQuery.$lte = currentUserProfile.ageRangePreference.max;
    }
    
    if (Object.keys(ageQuery).length > 0) {
      query.age = ageQuery;
    }
  }

  // Apply geospatial query if location exists
  if (currentUserProfile.location && currentUserProfile.location.coordinates) {
    const maxDistance = distance 
      ? parseInt(distance) * 1000 
      : (currentUserProfile.distancePreference || 100) * 1000;

    query.location = {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: currentUserProfile.location.coordinates,
        },
        $maxDistance: maxDistance,
      },
    };
  }

  // Get total count
  const total = await Profile.countDocuments(query);

  // Get profiles with pagination
  const profiles = await Profile.find(query)
    .populate('user', 'name email isOnline lastSeen')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  // Calculate distance for each profile
  const [userLon, userLat] = currentUserProfile.location.coordinates;
  const profilesWithDistance = profiles.map(profile => {
    const profileObj = profile.toObject();
    if (profile.location && profile.location.coordinates) {
      const [lon, lat] = profile.location.coordinates;
      profileObj.distance = calculateDistance(userLat, userLon, lat, lon);
    }
    return profileObj;
  });

  res.json({
    success: true,
    data: {
      profiles: profilesWithDistance,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        hasMore: profiles.length === limit,
      },
    },
  });
});

/**
 * Swipe on a user
 * @route POST /api/swipe/:userId
 */
exports.swipe = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { targetUserId } = req.params;
  const { action, note } = req.body;

  if (userId === targetUserId) {
    throw ApiError.badRequest('Cannot swipe on yourself');
  }

  // Check if already swiped
  const existingSwipe = await Swipe.findOne({
    userWhoSwiped: userId,
    userWhoWasSwiped: targetUserId,
  });

  if (existingSwipe) {
    throw ApiError.conflict('You have already swiped on this user');
  }

  // Create swipe record
  const swipe = await Swipe.create({
    userWhoSwiped: userId,
    userWhoWasSwiped: targetUserId,
    action,
    note,
  });

  let isMatch = false;
  let match = null;

  // If it's a like or superlike, check for mutual like
  if (action === 'like' || action === 'superlike') {
    const reciprocalSwipe = await Swipe.findOne({
      userWhoSwiped: targetUserId,
      userWhoWasSwiped: userId,
      action: { $in: ['like', 'superlike'] },
    });

    if (reciprocalSwipe) {
      // It's a match!
      isMatch = true;

      // Create or update match
      match = await Match.findOneAndUpdate(
        {
          users: { $all: [userId, targetUserId] },
        },
        {
          users: [userId, targetUserId],
          isMatched: true,
        },
        { upsert: true, new: true }
      );

      // Create notification for the other user
      await Notification.create({
        recipient: targetUserId,
        type: 'match',
        title: "It's a Match!",
        message: `You and ${req.user.name} liked each other`,
        data: {
          matchId: match._id,
          userId,
        },
      });

      // Send email notification
      try {
        const otherUserProfile = await Profile.findOne({ user: userId });
        const targetUserProfile = await Profile.findOne({ user: targetUserId });
        const targetUser = await User.findById(targetUserId);
        
        if (targetUser && targetUser.email) {
          await sendMatchNotificationEmail(
            targetUser.email,
            otherUserProfile?.name || 'Someone'
          );
        }
      } catch (error) {
        console.error('Failed to send match notification email:', error);
      }

      // Emit real-time notification via Socket.io
      try {
        const io = getIO();
        io.to(`user:${targetUserId}`).emit('new_match', {
          matchId: match._id,
          userId,
          message: "It's a match!",
        });
      } catch (error) {
        console.error('Failed to emit socket event:', error);
      }
    } else {
      // Just a like notification
      await Notification.create({
        recipient: targetUserId,
        type: 'like',
        title: 'Someone liked you',
        message: 'Check them out in your matches!',
        data: {
          userId,
        },
      });
    }
  }

  res.json({
    success: true,
    message: `Successfully swiped ${action}`,
    data: {
      swipe,
      isMatch,
      match,
    },
  });
});

/**
 * Get user's swipes
 * @route GET /api/swipe/history
 */
exports.getSwipeHistory = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 20 } = req.query;

  const swipes = await Swipe.find({ userWhoSwiped: userId })
    .populate('userWhoWasSwiped', 'name photos')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Swipe.countDocuments({ userWhoSwiped: userId });

  res.json({
    success: true,
    data: {
      swipes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    },
  });
});

// Helper function to calculate distance
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
}
