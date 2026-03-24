const Profile = require('../models/Profile');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

/**
 * Create or update profile
 * @route POST /api/profile
 */
exports.createProfile = catchAsync(async (req, res) => {
  const userId = req.user._id;

  // Check if profile already exists
  const existingProfile = await Profile.findOne({ user: userId });

  if (existingProfile) {
    throw ApiError.conflict('Profile already exists. Use update endpoint.');
  }

  // Create profile with user data
  const profile = await Profile.create({
    user: userId,
    ...req.body,
  });

  // Mark user profile as complete
  await User.findByIdAndUpdate(userId, { isVerified: true });

  res.status(201).json({
    success: true,
    message: 'Profile created successfully',
    data: { profile },
  });
});

/**
 * Update profile
 * @route PUT /api/profile
 */
exports.updateProfile = catchAsync(async (req, res) => {
  const userId = req.user._id;

  let profile = await Profile.findOne({ user: userId });

  if (!profile) {
    // Create profile if it doesn't exist
    profile = await Profile.create({
      user: userId,
      ...req.body,
    });
  } else {
    // Update existing profile
    profile = await Profile.findOneAndUpdate(
      { user: userId },
      req.body,
      { new: true, runValidators: true }
    );
  }

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { profile },
  });
});

/**
 * Get profile by user ID
 * @route GET /api/profile/:userId
 */
exports.getProfile = catchAsync(async (req, res) => {
  const { userId } = req.params;

  const profile = await Profile.findOne({ user: userId })
    .populate('user', 'name email isOnline lastSeen');

  if (!profile) {
    throw ApiError.notFound('Profile not found');
  }

  res.json({
    success: true,
    data: { profile },
  });
});

/**
 * Get current user's profile
 * @route GET /api/profile/me
 */
exports.getMyProfile = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const profile = await Profile.findOne({ user: userId })
    .populate('user', 'name email isOnline lastSeen');

  if (!profile) {
    throw ApiError.notFound('Profile not found. Please create your profile first.');
  }

  res.json({
    success: true,
    data: { profile },
  });
});

/**
 * Upload profile photos
 * @route POST /api/profile/upload
 */
exports.uploadPhotos = catchAsync(async (req, res) => {
  const userId = req.user._id;

  if (!req.files || req.files.length === 0) {
    throw ApiError.badRequest('Please upload at least one image');
  }

  const profile = await Profile.findOne({ user: userId });

  if (!profile) {
    throw ApiError.notFound('Profile not found');
  }

  // Upload each image to Cloudinary
  const uploadedPhotos = [];
  for (const file of req.files) {
    const result = await uploadToCloudinary(file, 'dating-app/profiles');
    uploadedPhotos.push({
      url: result.url,
      publicId: result.publicId,
      format: result.format,
      isPrimary: profile.photos.length === 0, // First photo is primary
      order: profile.photos.length + uploadedPhotos.length,
    });
  }

  // Add photos to profile
  profile.photos.push(...uploadedPhotos);
  await profile.save();

  res.json({
    success: true,
    message: `${uploadedPhotos.length} photo(s) uploaded successfully`,
    data: {
      photos: uploadedPhotos,
      totalPhotos: profile.photos.length,
    },
  });
});

/**
 * Delete a profile photo
 * @route DELETE /api/profile/photo/:photoIndex
 */
exports.deletePhoto = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { photoIndex } = req.params;

  const profile = await Profile.findOne({ user: userId });

  if (!profile) {
    throw ApiError.notFound('Profile not found');
  }

  if (!profile.photos[photoIndex]) {
    throw ApiError.notFound('Photo not found');
  }

  const photo = profile.photos[photoIndex];

  // Delete from Cloudinary
  if (photo.publicId) {
    await deleteFromCloudinary(photo.publicId);
  }

  // Remove from profile
  profile.photos.splice(photoIndex, 1);

  // Update primary photo if needed
  if (photo.isPrimary && profile.photos.length > 0) {
    profile.photos[0].isPrimary = true;
  }

  await profile.save();

  res.json({
    success: true,
    message: 'Photo deleted successfully',
  });
});

/**
 * Set primary photo
 * @route PUT /api/profile/photo/:photoIndex/primary
 */
exports.setPrimaryPhoto = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { photoIndex } = req.params;

  const profile = await Profile.findOne({ user: userId });

  if (!profile) {
    throw ApiError.notFound('Profile not found');
  }

  if (!profile.photos[photoIndex]) {
    throw ApiError.notFound('Photo not found');
  }

  // Set all photos to not primary
  profile.photos.forEach(photo => {
    photo.isPrimary = false;
  });

  // Set selected photo as primary
  profile.photos[photoIndex].isPrimary = true;
  await profile.save();

  res.json({
    success: true,
    message: 'Primary photo updated successfully',
  });
});

/**
 * Update location
 * @route PUT /api/profile/location
 */
exports.updateLocation = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { latitude, longitude, city, state, country, zipCode } = req.body;

  let profile = await Profile.findOne({ user: userId });

  if (!profile) {
    throw ApiError.notFound('Profile not found');
  }

  // Update location coordinates [longitude, latitude] for GeoJSON
  profile.location = {
    type: 'Point',
    coordinates: [longitude, latitude],
  };

  // Update address
  if (city || state || country || zipCode) {
    profile.address = {
      ...profile.address,
      city,
      state,
      country,
      zipCode,
    };
  }

  await profile.save();

  res.json({
    success: true,
    message: 'Location updated successfully',
    data: { profile },
  });
});

/**
 * Delete profile
 * @route DELETE /api/profile
 */
exports.deleteProfile = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const profile = await Profile.findOne({ user: userId });

  if (!profile) {
    throw ApiError.notFound('Profile not found');
  }

  // Delete all photos from Cloudinary
  for (const photo of profile.photos) {
    if (photo.publicId) {
      await deleteFromCloudinary(photo.publicId);
    }
  }

  // Delete profile
  await Profile.deleteOne({ user: userId });

  res.json({
    success: true,
    message: 'Profile deleted successfully',
  });
});
