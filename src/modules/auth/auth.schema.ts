import { z } from '@hono/zod-openapi';

// ── Request schemas ──────────────────────────────────────────────────

export const sendOtpSchema = z.object({
  email: z.string().email(),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
});

export const registerSchema = z.object({
  registrationToken: z.string().min(1),
  name: z.string().min(2),
  email: z.string().email(),
  workspaceName: z.string().min(2),
});

export const refreshSchema = z.object({
  refreshToken: z.string(),
});

export const updateMeSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().max(30).nullable().optional(),
  // Data URL or hosted URL — both accepted for now.
  avatar: z.string().max(2_000_000).nullable().optional(),
  jobTitle: z.string().max(120).nullable().optional(),
  timezone: z.string().max(60).nullable().optional(),
  // Set by the onboarding wizard when it completes.
  onboardedAt: z.string().datetime().nullable().optional(),
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type UpdateMeInput = z.infer<typeof updateMeSchema>;

// ── Response data schemas ────────────────────────────────────────────

export const AuthSendOtpData = z
  .object({
    message: z.string(),
  })
  .openapi('AuthSendOtpData');

export const AuthTokensData = z
  .object({
    accessToken: z.string(),
    refreshToken: z.string(),
  })
  .openapi('AuthTokensData');

export const AuthVerifyOtpData = z
  .object({
    isNewUser: z.boolean(),
    registrationToken: z.string().optional(),
    accessToken: z.string().optional(),
    refreshToken: z.string().optional(),
  })
  .openapi('AuthVerifyOtpData');

export const AuthRegisterData = z
  .object({
    user: z.object({
      _id: z.string(),
      name: z.string(),
      email: z.string(),
    }),
    workspace: z.object({
      _id: z.string(),
      name: z.string(),
      slug: z.string(),
    }),
    accessToken: z.string(),
    refreshToken: z.string(),
  })
  .openapi('AuthRegisterData');

export const AuthProfileData = z
  .object({
    _id: z.string(),
    name: z.string(),
    email: z.string(),
    phone: z.string().nullable().optional(),
    avatar: z.string().nullable().optional(),
    jobTitle: z.string().nullable().optional(),
    timezone: z.string().nullable().optional(),
    status: z.string(),
    onboardedAt: z.string().nullable().optional(),
    createdAt: z.string(),
  })
  .openapi('AuthProfileData');

export const AuthLogoutData = z
  .object({})
  .openapi('AuthLogoutData');
