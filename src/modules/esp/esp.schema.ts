import { z } from '@hono/zod-openapi'

/**
 * Discriminated by `provider` so we get exact credential shape per provider.
 * The frontend can drive its Connect form from PROVIDER_META in adapters/base.
 */
export const espCredentialsSchema = z.discriminatedUnion('provider', [
    z.object({
        provider: z.literal('resend'),
        apiKey: z.string().min(1),
    }),
    z.object({
        provider: z.literal('brevo'),
        apiKey: z.string().min(1),
    }),
    z.object({
        provider: z.literal('sendgrid'),
        apiKey: z.string().min(1),
    }),
    z.object({
        provider: z.literal('ses'),
        accessKeyId: z.string().min(1),
        secretAccessKey: z.string().min(1),
        region: z.string().min(1),
    }),
])
export type EspCredentialsInput = z.infer<typeof espCredentialsSchema>

export const createEspConnectionSchema = z.object({
    label: z.string().min(1).max(60),
    fromEmail: z.string().email().optional(),
    fromName: z.string().max(120).optional(),
    credentials: espCredentialsSchema,
    activate: z.boolean().optional(),
})
export type CreateEspConnectionInput = z.infer<typeof createEspConnectionSchema>

export const updateEspConnectionSchema = z.object({
    label: z.string().min(1).max(60).optional(),
    fromEmail: z.string().email().nullable().optional(),
    fromName: z.string().max(120).nullable().optional(),
    // Credentials are optional on update — only present when rotating them
    credentials: espCredentialsSchema.optional(),
    isActive: z.boolean().optional(),
})
export type UpdateEspConnectionInput = z.infer<typeof updateEspConnectionSchema>

// ── Response shapes ─────────────────────────────────────────────────

export const EspConnectionData = z
    .object({
        _id: z.string(),
        workspaceId: z.string(),
        provider: z.enum(['resend', 'brevo', 'sendgrid', 'ses']),
        label: z.string(),
        fromEmail: z.string().nullable(),
        fromName: z.string().nullable(),
        credentialsMasked: z.record(z.string()),
        isActive: z.boolean(),
        verifiedAt: z.string().nullable(),
        lastError: z.string().nullable(),
        createdAt: z.string(),
        updatedAt: z.string(),
    })
    .openapi('EspConnectionData')

export const EspVerifyData = z
    .object({
        ok: z.boolean(),
        message: z.string().optional(),
    })
    .openapi('EspVerifyData')
