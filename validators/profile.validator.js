const Joi = require('joi');

// Profile update validation schema
const profileUpdateSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 50 characters',
    }),
  age: Joi.number()
    .min(18)
    .max(120)
    .optional()
    .messages({
      'number.min': 'You must be at least 18 years old',
      'number.max': 'Invalid age',
    }),
  gender: Joi.string()
    .valid('male', 'female', 'non-binary', 'other')
    .optional(),
  lookingFor: Joi.string()
    .valid('male', 'female', 'everyone', 'non-binary', 'other')
    .optional(),
  bio: Joi.string()
    .max(500)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Bio cannot exceed 500 characters',
    }),
  interests: Joi.array()
    .items(Joi.string().trim())
    .optional(),
  height: Joi.number()
    .min(100)
    .max(250)
    .optional()
    .messages({
      'number.min': 'Invalid height',
      'number.max': 'Invalid height',
    }),
  education: Joi.string()
    .trim()
    .optional()
    .allow(''),
  occupation: Joi.string()
    .trim()
    .optional()
    .allow(''),
  relationshipStatus: Joi.string()
    .valid('single', 'divorced', 'widowed', 'separated')
    .optional(),
  children: Joi.boolean()
    .optional(),
  drinking: Joi.string()
    .valid('never', 'sometimes', 'regularly')
    .optional(),
  smoking: Joi.string()
    .valid('never', 'sometimes', 'regularly')
    .optional(),
  diet: Joi.string()
    .valid('non-vegetarian', 'vegetarian', 'vegan', 'other')
    .optional(),
  zodiacSign: Joi.string()
    .optional()
    .allow(''),
  languages: Joi.array()
    .items(Joi.string().trim())
    .optional(),
  showDistance: Joi.boolean()
    .optional(),
  ageRangePreference: Joi.object({
    min: Joi.number().min(18).max(100),
    max: Joi.number().min(18).max(100),
  }).optional(),
  distancePreference: Joi.number()
    .min(1)
    .max(1000)
    .optional()
    .messages({
      'number.min': 'Distance must be at least 1 km',
      'number.max': 'Distance cannot exceed 1000 km',
    }),
});

// Location update validation schema
const locationUpdateSchema = Joi.object({
  latitude: Joi.number()
    .min(-90)
    .max(90)
    .required()
    .messages({
      'number.min': 'Invalid latitude',
      'number.max': 'Invalid latitude',
    }),
  longitude: Joi.number()
    .min(-180)
    .max(180)
    .required()
    .messages({
      'number.min': 'Invalid longitude',
      'number.max': 'Invalid longitude',
    }),
  city: Joi.string().optional().allow(''),
  state: Joi.string().optional().allow(''),
  country: Joi.string().optional().allow(''),
  zipCode: Joi.string().optional().allow(''),
});

// Validate profile update request
const validateProfileUpdate = (req, res, next) => {
  const { error } = profileUpdateSchema.validate(req.body, { abortEarly: false });
  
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

// Validate location update request
const validateLocationUpdate = (req, res, next) => {
  const { error } = locationUpdateSchema.validate(req.body, { abortEarly: false });
  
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
  validateProfileUpdate,
  validateLocationUpdate,
};
