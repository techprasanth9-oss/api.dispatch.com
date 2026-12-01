import { Schema, model, type Document, type Types } from 'mongoose'

/**
 * EspConnection — a workspace's link to an outbound email provider.
 *
 * Credentials are encrypted at rest via `src/utils/crypto.ts` (envelope
 * encryption, AES-256-GCM). Never store or return them in plaintext outside
 * the send path. Sanitized responses use `maskSecret()`.
 *
 * A workspace may have multiple connections but only one `isActive` at a
 * time — the service enforces this atomically.
 */

export type EspProvider = 'resend' | 'brevo' | 'sendgrid' | 'ses'

export interface IEspConnectionDoc extends Document {
    _id: Types.ObjectId
    workspaceId: Types.ObjectId
    provider: EspProvider
    label: string
    fromEmail: string | null
    fromName: string | null
    /** Encrypted JSON blob — shape depends on provider. */
    encryptedCredentials: string
    isActive: boolean
    verifiedAt: Date | null
    lastError: string | null
    createdBy: Types.ObjectId
    createdAt: Date
    updatedAt: Date
}

const espConnectionSchema = new Schema<IEspConnectionDoc>(
    {
        workspaceId: {
            type: Schema.Types.ObjectId,
            ref: 'Workspace',
            required: true,
            index: true,
        },
        provider: {
            type: String,
            enum: ['resend', 'brevo', 'sendgrid', 'ses'],
            required: true,
        },
        // Human label so users can tell "Prod SES" apart from "Sandbox SES"
        label: { type: String, required: true, trim: true, maxlength: 60 },
        fromEmail: { type: String, default: null, trim: true, lowercase: true },
        fromName: { type: String, default: null, trim: true },
        encryptedCredentials: { type: String, required: true },
        isActive: { type: Boolean, default: false, index: true },
        verifiedAt: { type: Date, default: null },
        lastError: { type: String, default: null },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true },
)

// Enforce "one active per workspace" at query time (via service),
// plus this partial-unique index for belt-and-braces.
espConnectionSchema.index(
    { workspaceId: 1, isActive: 1 },
    { unique: true, partialFilterExpression: { isActive: true } },
)

export const EspConnection = model<IEspConnectionDoc>(
    'EspConnection',
    espConnectionSchema,
)
