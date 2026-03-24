const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters'],
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [18, 'You must be at least 18 years old'],
    max: [120, 'Invalid age'],
  },
  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: ['male', 'female', 'non-binary', 'other'],
  },
  lookingFor: {
    type: String,
    required: [true, 'Preference is required'],
    enum: ['male', 'female', 'everyone', 'non-binary', 'other'],
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters'],
    default: '',
  },
  interests: [{
    type: String,
    trim: true,
  }],
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0],
    },
  },
  address: {
    city: String,
    state: String,
    country: String,
    zipCode: String,
  },
  photos: [{
    url: String,
    publicId: String,
    isPrimary: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  }],
  height: {
    type: Number, // in cm
    min: [100, 'Invalid height'],
    max: [250, 'Invalid height'],
  },
  education: {
    type: String,
    trim: true,
  },
  occupation: {
    type: String,
    trim: true,
  },
  relationshipStatus: {
    type: String,
    enum: ['single', 'divorced', 'widowed', 'separated'],
    default: 'single',
  },
  children: {
    type: Boolean,
    default: false,
  },
  drinking: {
    type: String,
    enum: ['never', 'sometimes', 'regularly'],
    default: 'sometimes',
  },
  smoking: {
    type: String,
    enum: ['never', 'sometimes', 'regularly'],
    default: 'never',
  },
  diet: {
    type: String,
    enum: ['non-vegetarian', 'vegetarian', 'vegan', 'other'],
    default: 'non-vegetarian',
  },
  zodiacSign: {
    type: String,
  },
  languages: [{
    type: String,
    trim: true,
  }],
  isProfileComplete: {
    type: Boolean,
    default: false,
  },
  showDistance: {
    type: Boolean,
    default: true,
  },
  ageRangePreference: {
    min: {
      type: Number,
      default: 18,
    },
    max: {
      type: Number,
      default: 100,
    },
  },
  distancePreference: {
    type: Number, // in kilometers
    default: 100,
  },
}, {
  timestamps: true,
});

// Create 2dsphere index for geospatial queries
profileSchema.index({ location: '2dsphere' });
profileSchema.index({ user: 1 });
profileSchema.index({ gender: 1, lookingFor: 1 });

// Method to calculate distance from a point
profileSchema.methods.distanceFrom = function(longitude, latitude) {
  const [userLong, userLat] = this.location.coordinates;
  const R = 6371; // Earth's radius in km
  
  const dLat = ((latitude - userLat) * Math.PI) / 180;
  const dLon = ((longitude - userLong) * Math.PI) / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((userLat * Math.PI) / 180) * Math.cos((latitude * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance.toFixed(2);
};

module.exports = mongoose.model('Profile', profileSchema);
