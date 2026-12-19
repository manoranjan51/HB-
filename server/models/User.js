const mongoose = require('mongoose');
const isAllowedEmailDomain = require('../utils/domainValidator');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: isAllowedEmailDomain,
        message: 'Email must use the @hbplus.fit domain.'
      }
    },
    googleId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    profilePicture: {
      type: String,
      default: ''
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', userSchema);
