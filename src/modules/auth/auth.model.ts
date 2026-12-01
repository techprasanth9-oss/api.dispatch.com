import mongoose, { Schema, type Document } from 'mongoose';

// ── User ─────────────────────────────────────────────────────────────

export interface IUserDocument extends Document {
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  jobTitle: string | null;
  timezone: string | null;
  isVerified: boolean;
  status: 'active' | 'suspended';
  lastLoginAt: Date | null;
  onboardedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUserDocument>(
  {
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
    // Data URL (base64) today; migrate to cloud storage before scale.
    avatar: {
      type: String,
      default: null,
    },
    jobTitle: {
      type: String,
      default: null,
      trim: true,
    },
    // IANA timezone string, e.g. "Asia/Kolkata"
    timezone: {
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
    // Null = has not completed the onboarding wizard. Frontend routes new users
    // to /onboarding until this is set.
    onboardedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUserDocument>('User', userSchema);

// ── OTP ──────────────────────────────────────────────────────────────

export interface IOTPDocument extends Document {
  email: string;
  code: string;
  purpose: 'login' | 'register';
  attempts: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const otpSchema = new Schema<IOTPDocument>(
  {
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
  },
  { timestamps: true },
);

otpSchema.index({ email: 1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OTP = mongoose.model<IOTPDocument>('OTP', otpSchema);

// ── RefreshToken ─────────────────────────────────────────────────────
// Opaque tokens used for JWT rotation. TTL index auto-expires them.
// `kind` distinguishes user vs. super-admin so we can share one collection.

export interface IRefreshTokenDocument extends Document {
  token: string;
  subjectId: string;  // userId or adminId
  kind: 'user' | 'admin';
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const refreshTokenSchema = new Schema<IRefreshTokenDocument>(
  {
    token: { type: String, required: true, unique: true, index: true },
    subjectId: { type: String, required: true, index: true },
    kind: { type: String, enum: ['user', 'admin'], required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshToken = mongoose.model<IRefreshTokenDocument>(
  'RefreshToken',
  refreshTokenSchema,
);

// ── RegistrationToken ────────────────────────────────────────────────
// Short-lived token issued after OTP verify for a *new* user.
// Consumed by /auth/register to prove OTP was verified.

export interface IRegistrationTokenDocument extends Document {
  token: string;
  email: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const registrationTokenSchema = new Schema<IRegistrationTokenDocument>(
  {
    token: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, lowercase: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
registrationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RegistrationToken = mongoose.model<IRegistrationTokenDocument>(
  'RegistrationToken',
  registrationTokenSchema,
);

// ── RateLimit ────────────────────────────────────────────────────────
// Fixed-window counter for OTP send + generic API throttling.
// TTL auto-expires the window; no manual cleanup needed.

export interface IRateLimitDocument extends Document {
  key: string;
  count: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const rateLimitSchema = new Schema<IRateLimitDocument>(
  {
    key: { type: String, required: true, unique: true, index: true },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimit = mongoose.model<IRateLimitDocument>('RateLimit', rateLimitSchema);
