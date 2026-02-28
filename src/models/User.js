import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  subscriptionStatus: {
    type: String,
    enum: ['free', 'premium', 'accountant'],
    default: 'free',
  },
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
