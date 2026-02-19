import { z } from '@hono/zod-openapi';
// ── Request schemas ──────────────────────────────────────────────────
export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1, 'Password is required'),
});
export const refreshSchema = z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
});
// ── Response data schemas ────────────────────────────────────────────
export const AdminLoginData = z
    .object({
    admin: z.object({
        id: z.string(),
        email: z.string(),
        name: z.string(),
    }),
    accessToken: z.string(),
    refreshToken: z.string(),
})
    .openapi('AdminLoginData');
export const AdminTokensData = z
    .object({
    accessToken: z.string(),
    refreshToken: z.string(),
})
    .openapi('AdminTokensData');
export const AdminProfileData = z
    .object({
    id: z.string(),
    email: z.string(),
    name: z.string(),
    status: z.string(),
    createdAt: z.string(),
})
    .openapi('AdminProfileData');
