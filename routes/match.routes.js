const express = require('express');
const router = express.Router();
const matchController = require('../controllers/match.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes are protected
router.use(protect);

// More specific routes first
router.get('/count', matchController.getMatchCount);

// Generic routes
router.get('/', matchController.getMatches);
router.get('/:matchId', matchController.getMatch);
router.put('/:matchId/block', matchController.blockMatch);
router.delete('/:matchId', matchController.deleteMatch);

module.exports = router;
