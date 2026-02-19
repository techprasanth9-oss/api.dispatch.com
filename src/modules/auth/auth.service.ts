import { nanoid } from 'nanoid';
import { User, OTP } from './auth.model.js';
import { redis } from '@/config/redis.js';
import { env } from '@/config/env.js';
import { publish } from '@/infrastructure/queue/publisher.js';
import { generateOtp, hashOtp, verifyOtp as compareOtp } from '@/utils/otp.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken, revokeRefreshToken } from '@/utils/jwt.js';
import { AppError } from '@/utils/appError.js';
import { QUEUES } from '@/constants/queues.js';
import { createWorkspace } from '@/modules/workspace/workspace.service.js';
import type { IUser, VerifyOtpResult, RegisterResult, AuthTokens } from './auth.types.js';

// ── Redis key prefixes ──────────────────────────────────────────────

const OTP_RATE_PREFIX = 'otp_rate:';
const REG_TOKEN_PREFIX = 'reg:';

// ── Helpers ─────────────────────────────────────────────────────────

async function issueTokens(userId: string): Promise<AuthTokens> {
  const accessToken = signAccessToken(userId);
  const refreshToken = await signRefreshToken(userId);
  return { accessToken, refreshToken };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function sanitizeUser(user: any): IUser {
  const { __v, ...rest } = user;
  return rest as IUser;
}

// ── Service methods ─────────────────────────────────────────────────

export async function sendOtp(email: string) {
  // 1. Rate limit: max 5 OTP sends per email per hour
  const rateKey = `${OTP_RATE_PREFIX}${email}`;
  const count = await redis.incr(rateKey);
  if (count === 1) {
    await redis.expire(rateKey, 3600); // 1 hour window
  }
  if (count > 10) {
    throw AppError.rateLimited('Too many OTP requests. Try again in an hour.');
  }

  // 2. Delete any existing OTPs for this email
  await OTP.deleteMany({ email });

  // 3. Generate and hash OTP
  const code = generateOtp();
  console.log({code})
  const hashedCode = await hashOtp(code);

  // 4. Determine purpose
  const existingUser = await User.findOne({ email }).lean();
  const purpose = existingUser ? 'login' : 'register';

  // 5. Create OTP doc
  await OTP.create({
    email,
    code: hashedCode,
    purpose,
    expiresAt: new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  // 6. Publish email job to RabbitMQ
  publish(QUEUES.EMAIL_SEND, {
    to: email,
    subject: 'Your MailCraft OTP',
    html: `<p>Your verification code is: <strong>${code}</strong></p><p>It expires in ${env.OTP_EXPIRY_MINUTES} minutes.</p>`,
  });

  return { message: 'OTP sent' };
}

export async function verifyOtp(email: string, code: string): Promise<VerifyOtpResult> {
  // 1. Find most recent OTP
  const otp = await OTP.findOne({ email }).sort({ createdAt: -1 });

  if (!otp) {
    throw AppError.badRequest('OTP_EXPIRED', 'OTP has expired or was not found');
  }

  // 2. Check attempts
  if (otp.attempts >= env.OTP_MAX_ATTEMPTS) {
    throw AppError.badRequest('OTP_MAX_ATTEMPTS', 'Maximum OTP attempts exceeded. Request a new code.');
  }

  // 3. Increment attempts
  otp.attempts += 1;
  await otp.save();

  // 4. Compare
  const isValid = await compareOtp(code, otp.code);
  if (!isValid) {
    throw AppError.badRequest('OTP_INVALID', 'Invalid OTP code');
  }

  // 5. Delete the consumed OTP
  await otp.deleteOne();

  // 6. Check if user exists
  const existingUser = await User.findOne({ email }).lean();

  if (existingUser) {
    // Existing user — issue tokens
    await User.updateOne({ _id: existingUser._id }, { lastLoginAt: new Date(), isVerified: true });
    const tokens = await issueTokens(existingUser._id.toString());
    return {
      isNewUser: false,
      ...tokens,
      user: sanitizeUser(existingUser),
    };
  }

  // New user — create registration token
  const registrationToken = nanoid(32);
  await redis.set(`${REG_TOKEN_PREFIX}${registrationToken}`, email, 'EX', 600); // 10 min TTL

  return { isNewUser: true, registrationToken };
}

export async function register(
  registrationToken: string,
  name: string,
  email: string,
  workspaceName: string,
): Promise<RegisterResult> {
  // 1. Validate registration token
  const storedEmail = await redis.get(`${REG_TOKEN_PREFIX}${registrationToken}`);

  if (!storedEmail) {
    throw AppError.tokenInvalid('Registration token is invalid or expired');
  }

  // 2. Verify email matches
  if (storedEmail !== email) {
    throw AppError.tokenInvalid('Email does not match registration token');
  }

  // 3. Check user doesn't already exist
  const existingUser = await User.findOne({ email }).lean();
  if (existingUser) {
    throw AppError.conflict('EMAIL_ALREADY_EXISTS', 'A user with this email already exists');
  }

  // 4. Create user
  const user = await User.create({
    name,
    email,
    isVerified: true,
    status: 'active',
  });

  // 5. Create workspace (cross-domain service call)
  const workspace = await createWorkspace(user._id.toString(), workspaceName);

  // 6. Delete registration token
  await redis.del(`${REG_TOKEN_PREFIX}${registrationToken}`);

  // 7. Issue tokens
  const tokens = await issueTokens(user._id.toString());

  return {
    ...tokens,
    user: sanitizeUser(user.toObject()),
    workspace,
  };
}

export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  // verifyRefreshToken already deletes the old token (rotation)
  const userId = await verifyRefreshToken(refreshToken);

  // Verify user still exists and is active
  const user = await User.findById(userId).lean();
  if (!user) {
    throw AppError.unauthorized('User not found');
  }
  if (user.status !== 'active') {
    throw AppError.badRequest('ACCOUNT_SUSPENDED', 'Your account has been suspended');
  }

  return issueTokens(userId);
}

export async function logout(refreshToken: string) {
  await revokeRefreshToken(refreshToken);
  return { message: 'Logged out' };
}

export async function getMe(userId: string) {
  const user = await User.findById(userId).lean();
  if (!user) {
    throw AppError.notFound('User');
  }
  return sanitizeUser(user);
}

export async function updateMe(userId: string, data: { name?: string; phone?: string; avatar?: string }) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: data },
    { new: true, runValidators: true },
  ).lean();

  if (!user) {
    throw AppError.notFound('User');
  }

  return sanitizeUser(user);
}
