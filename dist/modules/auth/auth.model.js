import mongoose, { Schema } from 'mongoose';
const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    phone: {
        type: String,
        default: null,
    },
    avatar: {
        type: String,
        default: null,
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    status: {
        type: String,
        enum: ['active', 'suspended'],
        default: 'active',
    },
    lastLoginAt: {
        type: Date,
        default: null,
    },
}, { timestamps: true });
export const User = mongoose.model('User', userSchema);
const otpSchema = new Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
    },
    code: {
        type: String,
        required: true,
    },
    purpose: {
        type: String,
        enum: ['login', 'register'],
        required: true,
    },
    attempts: {
        type: Number,
        default: 0,
    },
    expiresAt: {
        type: Date,
        required: true,
    },
}, { timestamps: true });
otpSchema.index({ email: 1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const OTP = mongoose.model('OTP', otpSchema);
