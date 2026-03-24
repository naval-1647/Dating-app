const Match = require('../models/Match');
const Profile = require('../models/Profile');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

/**
 * Get all matches for current user
 * @route GET /api/matches
 */
exports.getMatches = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 20 } = req.query;

  const matches = await Match.getUserMatches(userId);

  // Get profiles and online status for each match
  const matchesWithDetails = await Promise.all(
    matches.map(async (match) => {
      const matchObj = match.toObject();
      const otherUserId = match.users.find(id => id.toString() !== userId.toString());
      
      const otherUserProfile = await Profile.findOne({ user: otherUserId });
      const otherUser = await User.findById(otherUserId).select('isOnline lastSeen');

      return {
        ...matchObj,
        otherUser: {
          _id: otherUserId,
          profile: otherUserProfile,
          isOnline: otherUser?.isOnline || false,
          lastSeen: otherUser?.lastSeen,
        },
      };
    })
  );

  res.json({
    success: true,
    data: { matches: matchesWithDetails },
  });
});

/**
 * Get specific match details
 * @route GET /api/matches/:matchId
 */
exports.getMatch = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { matchId } = req.params;

  const match = await Match.findById(matchId)
    .populate('users', 'name email photos')
    .populate('lastMessage');

  if (!match) {
    throw ApiError.notFound('Match not found');
  }

  // Verify user is part of this match
  const isUserInMatch = match.users.some(user => 
    user._id.toString() === userId.toString()
  );

  if (!isUserInMatch) {
    throw ApiError.forbidden('You are not part of this match');
  }

  res.json({
    success: true,
    data: { match },
  });
});

/**
 * Block/unblock a match
 * @route PUT /api/matches/:matchId/block
 */
exports.blockMatch = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { matchId } = req.params;
  const { block } = req.body; // true to block, false to unblock

  const match = await Match.findById(matchId);

  if (!match) {
    throw ApiError.notFound('Match not found');
  }

  // Verify user is part of this match
  const isUserInMatch = match.users.some(user => 
    user.toString() === userId.toString()
  );

  if (!isUserInMatch) {
    throw ApiError.forbidden('You are not part of this match');
  }

  match.isBlocked = block;
  match.blockedBy = block ? userId : null;
  await match.save();

  res.json({
    success: true,
    message: `Match ${block ? 'blocked' : 'unblocked'} successfully`,
  });
});

/**
 * Delete/unmatch
 * @route DELETE /api/matches/:matchId
 */
exports.deleteMatch = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { matchId } = req.params;

  const match = await Match.findById(matchId);

  if (!match) {
    throw ApiError.notFound('Match not found');
  }

  // Verify user is part of this match
  const isUserInMatch = match.users.some(user => 
    user.toString() === userId.toString()
  );

  if (!isUserInMatch) {
    throw ApiError.forbidden('You are not part of this match');
  }

  await Match.findByIdAndDelete(matchId);

  res.json({
    success: true,
    message: 'Match deleted successfully',
  });
});

/**
 * Get match count
 * @route GET /api/matches/count
 */
exports.getMatchCount = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const count = await Match.countDocuments({
    users: userId,
    isMatched: true,
    isBlocked: false,
  });

  res.json({
    success: true,
    data: { count },
  });
});
