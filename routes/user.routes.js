const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes are protected
router.use(protect);

// More specific routes first
router.get('/me', userController.getCurrentUser);
router.get('/search', userController.searchUsers);

// Generic routes
router.put('/me', userController.updateCurrentUser);
router.delete('/me', userController.deleteCurrentUser);
router.get('/:userId', userController.getUserById);

module.exports = router;
