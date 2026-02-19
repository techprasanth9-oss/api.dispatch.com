import { Resend } from 'resend';
import { env } from '../../config/env.js';
export class ResendProvider {
    client;
    constructor(apiKey) {
        this.client = new Resend(apiKey);
    }
    async send(params) {
        const result = await this.client.emails.send({
            from: params.from ?? env.EMAIL_FROM,
            to: Array.isArray(params.to) ? params.to : [params.to],
            subject: params.subject,
            html: params.html,
        });
        return { messageId: result.data?.id ?? '', status: 'sent' };
    }
    async validateCredentials() {
        try {
            await this.client.domains.list();
            return true;
        }
        catch {
            return false;
        }
    }
}
