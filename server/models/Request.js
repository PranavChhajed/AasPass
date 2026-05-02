const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 60
  },
  description: {
    type: String,
    required: true,
    maxlength: 200
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: String
  },
  imageUrl: {
    type: String
  },
  contactInfo: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'help_offered', 'completed'],
    default: 'open'
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  responses: [{
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    message: String,
    contact: String,
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: () => Date.now() + 24*60*60*1000 // 24 hours from now
  },
  completedAt: {
    type: Date
  }
});

// Create a 2dsphere index for geospatial queries on location
requestSchema.index({ location: '2dsphere' });
// TTL index for auto-deletion
requestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Request', requestSchema);
