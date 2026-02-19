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
  name: z.string().min(2),
  email: z.string().email(),
  workspaceName: z.string().min(2),
});

export const refreshSchema = z.object({
  refreshToken: z.string(),
});

export const updateMeSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  avatar: z.string().url().optional(),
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
    status: z.string(),
    createdAt: z.string(),
  })
  .openapi('AuthProfileData');

export const AuthLogoutData = z
  .object({})
  .openapi('AuthLogoutData');
