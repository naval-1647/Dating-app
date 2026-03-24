const mongoose = require('mongoose');

const swipeSchema = new mongoose.Schema({
  userWhoSwiped: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userWhoWasSwiped: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    enum: ['like', 'dislike', 'superlike'],
    required: true,
  },
  note: {
    type: String,
    maxlength: [200, 'Note cannot exceed 200 characters'],
  },
}, {
  timestamps: true,
});

// Compound index to prevent duplicate swipes
swipeSchema.index({ userWhoSwiped: 1, userWhoWasSwiped: 1 }, { unique: true });
swipeSchema.index({ userWhoSwiped: 1, createdAt: -1 });
swipeSchema.index({ userWhoWasSwiped: 1 });

// Static method to check if user already swiped on another user
swipeSchema.statics.hasUserSwiped = async function(userWhoSwiped, userWhoWasSwiped) {
  const swipe = await this.findOne({ userWhoSwiped, userWhoWasSwiped });
  return !!swipe;
};

// Static method to get all swipes by a user
swipeSchema.statics.getUserSwipes = async function(userId) {
  return await this.find({ userWhoSwiped: userId }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Swipe', swipeSchema);
