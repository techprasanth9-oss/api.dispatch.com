import type {
    EmailProvider,
    SendEmailParams,
    SendEmailResult,
} from '@/infrastructure/email/email.interface.js'
import type { AdapterContext } from './base.js'

/**
 * SendGrid v3 transactional adapter.
 * Docs: https://docs.sendgrid.com/api-reference/mail-send/mail-send
 */
export class SendGridProvider implements EmailProvider {
    constructor(
        private readonly apiKey: string,
        private readonly ctx: AdapterContext = {},
    ) {}

    async send(params: SendEmailParams): Promise<SendEmailResult> {
        const fromEmail = params.from ?? this.ctx.fromEmail
        if (!fromEmail) {
            throw new Error('SendGrid: sender email is required (set on connection or per-send)')
        }

        const recipients = (Array.isArray(params.to) ? params.to : [params.to]).map(
            (email) => ({ email }),
        )

        const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${this.apiKey}`,
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                personalizations: [{ to: recipients }],
                from: { email: fromEmail, name: this.ctx.fromName ?? undefined },
                reply_to: params.replyTo ? { email: params.replyTo } : undefined,
                subject: params.subject,
                content: [{ type: 'text/html', value: params.html }],
            }),
        })

        if (!res.ok) {
            const body = await res.text().catch(() => '')
            throw new Error(`SendGrid send failed (${res.status}): ${body.slice(0, 200)}`)
        }

        // SendGrid returns 202 with the message ID in X-Message-Id
        const messageId = res.headers.get('x-message-id') ?? ''
        return { messageId, status: 'sent' }
    }

    async validateCredentials(): Promise<boolean> {
        // Scopes endpoint returns 200 for any valid key
        try {
            const res = await fetch('https://api.sendgrid.com/v3/scopes', {
                headers: { Authorization: `Bearer ${this.apiKey}` },
            })
            return res.ok
        } catch {
            return false
        }
    }
}
