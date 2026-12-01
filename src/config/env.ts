import { config } from 'dotenv';
import { z } from 'zod';

// Load .env from CWD (repo root). Run `npm run dev` from api.mailix.io/
// and this resolves to ./.env.
config();

const envSchema = z.object({
  // Server
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),

  // MongoDB — the only *required* datastore. Everything else is optional.
  MONGODB_URI: z.string().url(),

  // JWT (user auth)
  JWT_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  ADMIN_JWT_SECRET: z.string().min(32),

  // OTP
  OTP_EXPIRY_MINUTES: z.coerce.number().default(5),
  OTP_MAX_ATTEMPTS: z.coerce.number().default(3),

  // Email (Resend) — required for OTP delivery
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().min(1),

  // CORS
  ALLOWED_ORIGINS: z.string().min(1),

  // Public URL used to build invite links (falls back to first CORS origin)
  APP_URL: z.string().url().optional(),

  // ─────────────────────────────────────────────────────────────────
  // Everything below is OPTIONAL. Features gracefully degrade when
  // the corresponding env is missing. See src/config/{feature}.ts
  // for the "if enabled…" checks.
  // ─────────────────────────────────────────────────────────────────

  // S3 / MinIO (asset uploads) — if unset, uploads accept data URLs only
  S3_ENDPOINT: z.string().url().optional(),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_REGION: z.string().default('us-east-1'),

  // Razorpay (billing) — if unset, billing routes return 501
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),

  // ESP credential encryption — 32-byte hex (64 chars).
  // Dev auto-derives if missing; production errors on first use.
  ENCRYPTION_KEY: z.string().optional(),

  // Public URL of this API as email clients reach it. Countdown timers,
  // QR codes and calendar files in sent emails link here.
  PUBLIC_API_URL: z.string().url().optional(),

  // Set to "true" only behind a reverse proxy that overwrites X-Forwarded-For;
  // otherwise clients could spoof their IP to dodge rate limits.
  TRUST_PROXY: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;

// Convenience flags — code paths can check these instead of re-checking env
export const features = {
  s3: Boolean(env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY && env.S3_SECRET_KEY),
  billing: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
} as const;
