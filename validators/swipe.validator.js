const Joi = require('joi');

// Swipe validation schema
const swipeSchema = Joi.object({
  action: Joi.string()
    .valid('like', 'dislike', 'superlike')
    .required()
    .messages({
      'string.empty': 'Action is required',
      'any.only': 'Action must be like, dislike, or superlike',
    }),
  note: Joi.string()
    .max(200)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Note cannot exceed 200 characters',
    }),
});

// Get suggestions query validation
const suggestionsQuerySchema = Joi.object({
  page: Joi.number()
    .min(1)
    .default(1),
  limit: Joi.number()
    .min(1)
    .max(50)
    .default(20),
  gender: Joi.string()
    .valid('male', 'female', 'non-binary', 'other', 'everyone')
    .optional(),
  minAge: Joi.number()
    .min(18)
    .max(120)
    .optional(),
  maxAge: Joi.number()
    .min(18)
    .max(120)
    .optional(),
  distance: Joi.number()
    .min(1)
    .max(1000)
    .optional(),
});

// Validate swipe request
const validateSwipe = (req, res, next) => {
  const { error } = swipeSchema.validate(req.body, { abortEarly: false });
  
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

// Validate suggestions query parameters
const validateSuggestionsQuery = (req, res, next) => {
  const { error } = suggestionsQuerySchema.validate(req.query, { abortEarly: false });
  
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
  validateSwipe,
  validateSuggestionsQuery,
};
