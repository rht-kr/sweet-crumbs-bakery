import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 16
    },
    phoneNormalized: {
      type: String,
      unique: true,
      sparse: true
    },
    phoneVerified: {
      type: Boolean,
      default: false
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    address: {
      type: String,
      trim: true,
      maxlength: 200,
      default: ''
    },
    city: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ''
    },
    pincode: {
      type: String,
      trim: true,
      maxlength: 12,
      default: ''
    }
  },
  { timestamps: true }
);

export const Customer = mongoose.model('Customer', customerSchema);
