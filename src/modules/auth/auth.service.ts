import { nanoid } from 'nanoid';
import { User, OTP, RegistrationToken, RateLimit } from './auth.model.js';
import { env } from '@/config/env.js';
import { getEmailProvider } from '@/infrastructure/email/index.js';
import { generateOtp, hashOtp, verifyOtp as compareOtp } from '@/utils/otp.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken, revokeRefreshToken } from '@/utils/jwt.js';
import { AppError } from '@/utils/appError.js';
import { createWorkspace } from '@/modules/workspace/workspace.service.js';
import logger from '@/utils/logger.js';
import type { IUser, VerifyOtpResult, RegisterResult, AuthTokens } from './auth.types.js';
import type { UpdateMeInput } from './auth.schema.js';

// ── Constants ────────────────────────────────────────────────────────

const OTP_RATE_LIMIT_MAX = 10;
const OTP_RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const REGISTRATION_TOKEN_TTL_MS = 10 * 60 * 1000; // 10 minutes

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

/**
 * Increment the OTP-send counter for this email inside a 1h window.
 * Uses a Mongo upsert with a TTL index (expiresAt auto-purges the doc)
 * — no Redis required. Returns the new count.
 */
async function incrementOtpCounter(email: string): Promise<number> {
  const key = `otp_send:${email}`;
  const now = Date.now();
  const expiresAt = new Date(now + OTP_RATE_WINDOW_MS);

  // Atomic: create with count=1 if missing, else increment.
  const doc = await RateLimit.findOneAndUpdate(
    { key },
    {
      $inc: { count: 1 },
      // Only set expiresAt on first insert so the 1h window doesn't slide.
      $setOnInsert: { expiresAt },
    },
    { upsert: true, new: true },
  );
  return doc.count;
}

/**
 * Send the OTP email inline via Resend. Fire-and-forget: if the mail
 * provider is down, we still return success so the OTP flow proceeds
 * (user can request a resend). Logs the failure.
 */
function sendOtpEmail(email: string, code: string): void {
  const provider = getEmailProvider();
  provider
    .send({
      to: email,
      subject: 'Your Mailix verification code',
      html: `<p>Your verification code is: <strong>${code}</strong></p><p>It expires in ${env.OTP_EXPIRY_MINUTES} minutes.</p>`,
    })
    .catch((err) => logger.error({ err, email }, '[auth] OTP email send failed'));
}

// ── Service methods ─────────────────────────────────────────────────

export async function sendOtp(email: string) {
  // 1. Rate limit — max OTP sends per email per hour
  const count = await incrementOtpCounter(email);
  if (count > OTP_RATE_LIMIT_MAX) {
    throw AppError.rateLimited('Too many OTP requests. Try again in an hour.');
  }

  // 2. Delete any existing OTPs for this email so the newest one wins
  await OTP.deleteMany({ email });

  // 3. Generate + hash OTP
  const code = generateOtp();
  const hashedCode = await hashOtp(code);
  // Never log codes outside local development
  if (env.NODE_ENV === 'development') {
    logger.debug({ email, code }, '[auth] OTP generated (dev only)');
  }

  // 4. Determine purpose (for analytics; register vs login)
  const existingUser = await User.findOne({ email }).lean();
  const purpose = existingUser ? 'login' : 'register';

  // 5. Store hashed OTP
  await OTP.create({
    email,
    code: hashedCode,
    purpose,
    expiresAt: new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  // 6. Send inline (no queue)
  sendOtpEmail(email, code);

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

  // 5. Delete consumed OTP
  await otp.deleteOne();

  // 6. Existing user → tokens. New user → registration token.
  const existingUser = await User.findOne({ email }).lean();

  if (existingUser) {
    await User.updateOne({ _id: existingUser._id }, { lastLoginAt: new Date(), isVerified: true });
    const tokens = await issueTokens(existingUser._id.toString());
    return {
      isNewUser: false,
      ...tokens,
      user: sanitizeUser(existingUser),
    };
  }

  const registrationToken = nanoid(32);
  await RegistrationToken.create({
    token: registrationToken,
    email,
    expiresAt: new Date(Date.now() + REGISTRATION_TOKEN_TTL_MS),
  });

  return { isNewUser: true, registrationToken };
}

export async function register(
  registrationToken: string,
  name: string,
  email: string,
  workspaceName: string,
): Promise<RegisterResult> {
  // 1. Validate + consume registration token in one atomic op
  const tokenDoc = await RegistrationToken.findOneAndDelete({ token: registrationToken });
  if (!tokenDoc || tokenDoc.expiresAt.getTime() < Date.now()) {
    throw AppError.tokenInvalid('Registration token is invalid or expired');
  }

  // 2. Verify email matches
  if (tokenDoc.email !== email) {
    throw AppError.tokenInvalid('Email does not match registration token');
  }

  // 3. Guard against duplicate user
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
    lastLoginAt: new Date(),
  });

  // 5. Create workspace (cross-domain call — seeds categories, subscription, etc.)
  const workspace = await createWorkspace(user._id.toString(), workspaceName);

  // 6. Issue tokens
  const tokens = await issueTokens(user._id.toString());

  return {
    ...tokens,
    user: sanitizeUser(user.toObject()),
    workspace,
  };
}

export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  // verifyRefreshToken deletes the old token (rotation)
  const userId = await verifyRefreshToken(refreshToken);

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

export async function updateMe(userId: string, data: UpdateMeInput) {
  const $set: Record<string, unknown> = { ...data };
  if (typeof data.onboardedAt === 'string') {
    $set.onboardedAt = new Date(data.onboardedAt);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set },
    { new: true, runValidators: true },
  ).lean();

  if (!user) {
    throw AppError.notFound('User');
  }

  return sanitizeUser(user);
}
