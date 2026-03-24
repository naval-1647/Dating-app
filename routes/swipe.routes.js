const express = require('express');
const router = express.Router();
const swipeController = require('../controllers/swipe.controller');
const { protect } = require('../middleware/auth.middleware');
const { validateSwipe, validateSuggestionsQuery } = require('../validators/swipe.validator');

// All routes are protected
router.use(protect);

// More specific routes first
router.get('/suggestions', validateSuggestionsQuery, swipeController.getSuggestions);
router.get('/history', swipeController.getSwipeHistory);

// Generic routes
router.post('/:targetUserId', validateSwipe, swipeController.swipe);

module.exports = router;
