const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const { protect } = require('../middleware/auth.middleware');
const { validateMessage } = require('../validators/user.validator');
const { chatLimiter } = require('../middleware/rateLimiter.middleware');

// All routes are protected
router.use(protect);

// More specific routes first
router.get('/search', chatController.searchMessages);

// Generic routes
router.get('/messages/:matchId', chatController.getMessages);
router.post('/messages/:matchId', chatLimiter, validateMessage, chatController.sendMessage);
router.put('/messages/:matchId/read', chatController.markAsRead);
router.delete('/messages/:messageId', chatController.deleteMessage);

module.exports = router;
