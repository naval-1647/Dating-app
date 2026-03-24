const nodemailer = require('nodemailer');
const logger = require('./logger');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Send email
 * @param {Object} options - Email options
 * @param {String} options.to - Recipient email
 * @param {String} options.subject - Email subject
 * @param {String} options.text - Plain text body
 * @param {String} options.html - HTML body
 * @returns {Promise<Object>} Email send result
 */
const sendEmail = async (options) => {
  try {
    // Check if email is properly configured
    if (!process.env.EMAIL_USER || process.env.EMAIL_USER.includes('your-email') || 
        !process.env.EMAIL_PASS || process.env.EMAIL_PASS.includes('your-app-password')) {
      logger.warn('Email credentials not configured. Email sending disabled in development.');
      logger.info(`Email would be sent to ${options.to} with subject: ${options.subject}`);
      return { success: true, messageId: 'mock-message-id', mocked: true };
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `Dating App <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    logger.info(`Email sent to ${options.to}: ${info.messageId}`);
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    logger.error('Email send error:', error);
    throw new Error('Failed to send email');
  }
};

/**
 * Send verification email
 * @param {String} email - Recipient email
 * @param {String} verificationToken - Verification token
 * @returns {Promise<Object>} Email send result
 */
const sendVerificationEmail = async (email, verificationToken) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Welcome to Dating App!</h2>
      <p>Please verify your email address by clicking the button below:</p>
      <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #ff4757; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">
        Verify Email
      </a>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
      <p>This link will expire in 24 hours.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;" />
      <p style="color: #999; font-size: 12px;">If you didn't create this account, please ignore this email.</p>
    </div>
  `;

  return await sendEmail({
    to: email,
    subject: 'Verify Your Email - Dating App',
    text: `Please verify your email by visiting: ${verificationUrl}`,
    html,
  });
};

/**
 * Send password reset email
 * @param {String} email - Recipient email
 * @param {String} resetToken - Password reset token
 * @returns {Promise<Object>} Email send result
 */
const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Password Reset Request</h2>
      <p>You requested to reset your password. Click the button below to proceed:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #ff4757; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">
        Reset Password
      </a>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #666;">${resetUrl}</p>
      <p>This link will expire in 1 hour.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;" />
      <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email and your password will remain unchanged.</p>
    </div>
  `;

  return await sendEmail({
    to: email,
    subject: 'Password Reset - Dating App',
    text: `Reset your password by visiting: ${resetUrl}`,
    html,
  });
};

/**
 * Send match notification email
 * @param {String} email - Recipient email
 * @param {String} matchedUserName - Name of the matched user
 * @returns {Promise<Object>} Email send result
 */
const sendMatchNotificationEmail = async (email, matchedUserName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>🎉 It's a Match!</h2>
      <p>Great news! You and <strong>${matchedUserName}</strong> liked each other.</p>
      <p>Start a conversation and see where it goes!</p>
      <a href="${process.env.FRONTEND_URL}/matches" style="display: inline-block; padding: 12px 24px; background-color: #ff4757; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">
        View Match
      </a>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;" />
      <p style="color: #999; font-size: 12px;">You can turn off email notifications in your account settings.</p>
    </div>
  `;

  return await sendEmail({
    to: email,
    subject: `It's a Match! - Dating App`,
    text: `You matched with ${matchedUserName}! Start a conversation now.`,
    html,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendMatchNotificationEmail,
};
