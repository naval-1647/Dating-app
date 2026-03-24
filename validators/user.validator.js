const Joi = require('joi');

// Message validation schema
const messageSchema = Joi.object({
  content: Joi.string()
    .required()
    .trim()
    .max(1000)
    .messages({
      'string.empty': 'Message content is required',
      'string.max': 'Message cannot exceed 1000 characters',
    }),
  type: Joi.string()
    .valid('text', 'image', 'gif', 'sticker')
    .default('text'),
  mediaUrl: Joi.string()
    .uri()
    .optional()
    .allow(''),
});

// Validate message request
const validateMessage = (req, res, next) => {
  const { error } = messageSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path[0],
      message: detail.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }
  
  next();
};

module.exports = {
  validateMessage,
};
