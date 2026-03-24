const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');
const { protect } = require('../middleware/auth.middleware');
const { validateProfileUpdate, validateLocationUpdate } = require('../validators/profile.validator');
const { uploadLimiter } = require('../middleware/rateLimiter.middleware');

// Multer setup for file uploads
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// All routes are protected
router.use(protect);

// More specific routes first
router.get('/me', profileController.getMyProfile);
router.post('/upload', uploadLimiter, upload.array('photos', 5), profileController.uploadPhotos);
router.delete('/photo/:photoIndex', profileController.deletePhoto);
router.put('/photo/:photoIndex/primary', profileController.setPrimaryPhoto);
router.put('/location', validateLocationUpdate, profileController.updateLocation);

// Profile CRUD
router.post('/', validateProfileUpdate, profileController.createProfile);
router.put('/', validateProfileUpdate, profileController.updateProfile);
router.delete('/', profileController.deleteProfile);

// Get other user's profile (most generic last)
router.get('/:userId', profileController.getProfile);

module.exports = router;
