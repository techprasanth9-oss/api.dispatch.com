import { Resend } from 'resend'
import type {
    EmailProvider,
    SendEmailParams,
    SendEmailResult,
} from '@/infrastructure/email/email.interface.js'
import type { AdapterContext } from './base.js'

/**
 * Resend adapter for the BYO-ESP system.
 * The platform default (used for OTP + fallback) lives in
 * `src/infrastructure/email/resend.adapter.ts` and reads from env directly —
 * this variant takes credentials at construction time so each workspace
 * connection is isolated.
 */
export class ResendConnectedProvider implements EmailProvider {
    private client: Resend

    constructor(
        private readonly apiKey: string,
        private readonly ctx: AdapterContext = {},
    ) {
        this.client = new Resend(apiKey)
    }

    async send(params: SendEmailParams): Promise<SendEmailResult> {
        const fromEmail = params.from ?? this.ctx.fromEmail
        if (!fromEmail) {
            throw new Error('Resend: sender email is required (set on connection or per-send)')
        }

        const from = this.ctx.fromName ? `${this.ctx.fromName} <${fromEmail}>` : fromEmail
        const result = await this.client.emails.send({
            from,
            to: Array.isArray(params.to) ? params.to : [params.to],
            subject: params.subject,
            html: params.html,
            replyTo: params.replyTo,
        })

        if (result.error) {
            throw new Error(`Resend send failed: ${result.error.message}`)
        }
        return { messageId: result.data?.id ?? '', status: 'sent' }
    }

    async validateCredentials(): Promise<boolean> {
        try {
            await this.client.domains.list()
            return true
        } catch {
            return false
        }
    }
}
