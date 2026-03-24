const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Profile = require('../models/Profile');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { generateToken, hashToken, formatUserResponse } = require('../utils/helpers');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/emailService');

/**
 * Generate JWT access token
 * @param {String} userId - User ID
 * @returns {String} JWT token
 */
const generateAccessToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m',
  });
};

/**
 * Signup controller
 * @route POST /api/auth/signup
 */
exports.signup = catchAsync(async (req, res) => {
  const { email, phone, password } = req.body;

  if (!email || !password) {
    throw ApiError.badRequest('Email and password are required');
  }

  // Normalize email
  const normalizedEmail = email.toLowerCase().trim();

  // Check if user already exists
  const existingUser = await User.findOne({ 
    $or: [{ email: normalizedEmail }, { phone: phone ? phone.trim() : null }] 
  });

  if (existingUser) {
    throw ApiError.conflict('User with this email or phone already exists');
  }

  // Create user
  const user = await User.create({
    email: normalizedEmail,
    phone: phone ? phone.trim() : undefined,
    password,
  });

  // Generate verification token
  const verificationToken = generateToken();
  user.verificationToken = hashToken(verificationToken);
  await user.save();

  // Send verification email
  await sendVerificationEmail(email, verificationToken);

  // Generate tokens
  const accessToken = generateAccessToken(user._id);
  const refreshToken = user.generateRefreshToken();

  // Save refresh token
  user.refreshToken = refreshToken;
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Account created successfully. Please verify your email.',
    data: {
      user: formatUserResponse(user),
      accessToken,
      refreshToken,
    },
  });
});

/**
 * Login controller
 * @route POST /api/auth/login
 */
exports.login = catchAsync(async (req, res) => {
  const { email, phone, password } = req.body;

  if (!email && !phone) {
    throw ApiError.badRequest('Email or phone is required');
  }

  if (!password) {
    throw ApiError.badRequest('Password is required');
  }

  // Find user by email or phone
  const query = {};
  if (email) query.email = email.toLowerCase();
  if (phone) query.phone = phone;

  const user = await User.findOne(
    email ? { email: email.toLowerCase() } : { phone }
  ).select('+password');

  if (!user) {
    throw ApiError.unauthorized('Invalid email/phone or password');
  }

  // Check if user is banned
  if (user.isBanned) {
    throw ApiError.forbidden(`Your account has been banned. Reason: ${user.bannedReason || 'Violation of terms'}`);
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email/phone or password');
  }

  // Generate tokens
  const accessToken = generateAccessToken(user._id);
  const refreshToken = user.generateRefreshToken();

  // Update refresh token and last seen
  user.refreshToken = refreshToken;
  user.lastSeen = new Date();
  await user.save();

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: formatUserResponse(user),
      accessToken,
      refreshToken,
    },
  });
});

/**
 * Refresh access token controller
 * @route POST /api/auth/refresh
 */
exports.refreshToken = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw ApiError.unauthorized('Refresh token required');
  }

  // Verify refresh token
  const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

  // Find user
  const user = await User.findById(decoded.id);

  if (!user || user.refreshToken !== refreshToken) {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  // Generate new access token
  const accessToken = generateAccessToken(user._id);

  res.json({
    success: true,
    data: {
      accessToken,
    },
  });
});

/**
 * Logout controller
 * @route POST /api/auth/logout
 */
exports.logout = catchAsync(async (req, res) => {
  // Clear refresh token
  req.user.refreshToken = null;
  await req.user.save();

  res.json({
    success: true,
    message: 'Logout successful',
  });
});

/**
 * Verify email controller
 * @route GET /api/auth/verify-email/:token
 */
exports.verifyEmail = catchAsync(async (req, res) => {
  const { token } = req.params;

  if (!token) {
    throw ApiError.badRequest('Verification token required');
  }

  // Hash the token
  const hashedToken = hashToken(token);

  // Find user with valid token
  const user = await User.findOne({
    verificationToken: hashedToken,
  });

  if (!user) {
    throw ApiError.badRequest('Invalid or expired verification token');
  }

  // Mark user as verified
  user.isVerified = true;
  user.verificationToken = null;
  await user.save();

  res.json({
    success: true,
    message: 'Email verified successfully',
  });
});

/**
 * Forgot password controller
 * @route POST /api/auth/forgot-password
 */
exports.forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    // Don't reveal if user exists or not for security
    return res.json({
      success: true,
      message: 'If an account exists with this email, you will receive a password reset link.',
    });
  }

  // Generate reset token
  const resetToken = generateToken();
  user.resetPasswordToken = hashToken(resetToken);
  user.resetPasswordExpire = new Date(Date.now() + parseInt(process.env.JWT_RESET_PASSWORD_EXPIRE) || 3600000);
  await user.save();

  // Send reset email
  await sendPasswordResetEmail(email, resetToken);

  res.json({
    success: true,
    message: 'If an account exists with this email, you will receive a password reset link.',
  });
});

/**
 * Reset password controller
 * @route POST /api/auth/reset-password
 */
exports.resetPassword = catchAsync(async (req, res) => {
  const { token, password } = req.body;

  if (!token) {
    throw ApiError.badRequest('Reset token required');
  }

  // Hash token
  const hashedToken = hashToken(token);

  // Find user with valid reset token
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: new Date() },
  });

  if (!user) {
    throw ApiError.badRequest('Invalid or expired reset token');
  }

  // Update password
  user.password = password;
  user.resetPasswordToken = null;
  user.resetPasswordExpire = null;
  user.refreshToken = null; // Invalidate existing sessions
  await user.save();

  res.json({
    success: true,
    message: 'Password reset successful. Please login with your new password.',
  });
});

/**
 * Get current user controller
 * @route GET /api/auth/me
 */
exports.getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);

  res.json({
    success: true,
    data: {
      user: formatUserResponse(user),
    },
  });
});
