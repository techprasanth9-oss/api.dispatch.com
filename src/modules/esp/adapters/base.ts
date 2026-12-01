import type { EmailProvider } from '@/infrastructure/email/email.interface.js'
import type { EspProvider } from '../esp.model.js'

/**
 * BYO-ESP adapter contract. Every provider implements `send` and
 * `validateCredentials` so the send path is uniform. The credentials
 * shape is provider-specific (see credential union below).
 */
export type EspAdapter = EmailProvider

/**
 * Per-provider credential shapes. Enforced by the ESP-connect zod
 * schema so bad inputs fail at the API boundary, not deep in the send
 * path.
 */
export type EspCredentials =
    | { provider: 'resend'; apiKey: string }
    | { provider: 'brevo'; apiKey: string }
    | { provider: 'sendgrid'; apiKey: string }
    | {
          provider: 'ses'
          accessKeyId: string
          secretAccessKey: string
          region: string
      }

export interface AdapterContext {
    fromEmail?: string | null
    fromName?: string | null
}

/**
 * Metadata for the frontend provider grid. `credentialFields` drives the
 * Connect dialog form.
 */
export interface ProviderMeta {
    id: EspProvider
    name: string
    description: string
    docsUrl: string
    credentialFields: Array<{
        key: string
        label: string
        placeholder: string
        secret?: boolean
        required?: boolean
    }>
    available: boolean
}

export const PROVIDER_META: Record<EspProvider, ProviderMeta> = {
    resend: {
        id: 'resend',
        name: 'Resend',
        description: 'Modern, developer-friendly. Free tier: 100 emails/day.',
        docsUrl: 'https://resend.com/api-keys',
        credentialFields: [
            { key: 'apiKey', label: 'API key', placeholder: 're_...', secret: true, required: true },
        ],
        available: true,
    },
    brevo: {
        id: 'brevo',
        name: 'Brevo',
        description: 'Formerly Sendinblue. Generous free tier: 300 emails/day.',
        docsUrl: 'https://app.brevo.com/settings/keys/api',
        credentialFields: [
            { key: 'apiKey', label: 'API key', placeholder: 'xkeysib-...', secret: true, required: true },
        ],
        available: true,
    },
    sendgrid: {
        id: 'sendgrid',
        name: 'SendGrid',
        description: 'Twilio-owned. Robust at scale, ubiquitous in enterprise.',
        docsUrl: 'https://app.sendgrid.com/settings/api_keys',
        credentialFields: [
            { key: 'apiKey', label: 'API key', placeholder: 'SG....', secret: true, required: true },
        ],
        available: true,
    },
    ses: {
        id: 'ses',
        name: 'Amazon SES',
        description: 'Cheapest at scale. Requires SES-in-production status.',
        docsUrl: 'https://console.aws.amazon.com/ses/',
        credentialFields: [
            { key: 'accessKeyId', label: 'Access key ID', placeholder: 'AKIA...', required: true },
            { key: 'secretAccessKey', label: 'Secret access key', placeholder: '••••', secret: true, required: true },
            { key: 'region', label: 'Region', placeholder: 'us-east-1', required: true },
        ],
        // Requires @aws-sdk/client-sesv2 — install and flip when ready.
        available: false,
    },
}
