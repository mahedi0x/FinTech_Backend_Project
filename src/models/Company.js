import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  industry: {
    type: String,
    required: true,
  },
  foundedDate: {
    type: Date,
  },
  description: {
    type: String,
  },
}, { timestamps: true });

export const Company = mongoose.model('Company', companySchema);
