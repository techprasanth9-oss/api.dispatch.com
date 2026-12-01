import type { EmailProvider } from '@/infrastructure/email/email.interface.js'
import type { AdapterContext, EspCredentials } from './base.js'
import { ResendConnectedProvider } from './resend.js'
import { BrevoProvider } from './brevo.js'
import { SendGridProvider } from './sendgrid.js'

/**
 * Factory: turn a validated credentials object into a live provider.
 * The zod schema at the API boundary guarantees the discriminator + shape,
 * so we only need a switch here.
 *
 * SES intentionally throws — enable by installing @aws-sdk/client-sesv2
 * and implementing the adapter.
 */
export function createAdapter(
    creds: EspCredentials,
    ctx: AdapterContext = {},
): EmailProvider {
    switch (creds.provider) {
        case 'resend':
            return new ResendConnectedProvider(creds.apiKey, ctx)
        case 'brevo':
            return new BrevoProvider(creds.apiKey, ctx)
        case 'sendgrid':
            return new SendGridProvider(creds.apiKey, ctx)
        case 'ses':
            throw new Error(
                'SES adapter not yet available. Install @aws-sdk/client-sesv2 and enable in adapters/index.ts.',
            )
        default: {
            // exhaustive check — a new provider added to the union but not here
            // will surface at compile time.
            const _never: never = creds
            throw new Error(`Unknown ESP provider: ${JSON.stringify(_never)}`)
        }
    }
}

export * from './base.js'
