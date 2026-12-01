import type {
    EmailProvider,
    SendEmailParams,
    SendEmailResult,
} from '@/infrastructure/email/email.interface.js'
import type { AdapterContext } from './base.js'

/**
 * Brevo (formerly Sendinblue) transactional adapter.
 * Docs: https://developers.brevo.com/reference/sendtransacemail
 */
export class BrevoProvider implements EmailProvider {
    constructor(
        private readonly apiKey: string,
        private readonly ctx: AdapterContext = {},
    ) {}

    async send(params: SendEmailParams): Promise<SendEmailResult> {
        const fromEmail = params.from ?? this.ctx.fromEmail
        if (!fromEmail) {
            throw new Error('Brevo: sender email is required (set on connection or per-send)')
        }

        const to = (Array.isArray(params.to) ? params.to : [params.to]).map((email) => ({
            email,
        }))

        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'api-key': this.apiKey,
                'content-type': 'application/json',
                accept: 'application/json',
            },
            body: JSON.stringify({
                sender: { email: fromEmail, name: this.ctx.fromName ?? undefined },
                to,
                subject: params.subject,
                htmlContent: params.html,
                replyTo: params.replyTo ? { email: params.replyTo } : undefined,
            }),
        })

        if (!res.ok) {
            const body = await res.text().catch(() => '')
            throw new Error(`Brevo send failed (${res.status}): ${body.slice(0, 200)}`)
        }

        const json = (await res.json().catch(() => ({}))) as { messageId?: string }
        return { messageId: json.messageId ?? '', status: 'sent' }
    }

    async validateCredentials(): Promise<boolean> {
        // Lightweight account fetch — 200 = valid key
        try {
            const res = await fetch('https://api.brevo.com/v3/account', {
                headers: { 'api-key': this.apiKey, accept: 'application/json' },
            })
            return res.ok
        } catch {
            return false
        }
    }
}
