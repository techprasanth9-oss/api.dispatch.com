import { Resend } from 'resend';
import { env } from '@/config/env.js';
import type { EmailProvider, SendEmailParams, SendEmailResult } from './email.interface.js';

export class ResendProvider implements EmailProvider {
  private client: Resend;

  constructor(apiKey: string) {
    this.client = new Resend(apiKey);
  }

  async send(params: SendEmailParams): Promise<SendEmailResult> {
    const result = await this.client.emails.send({
      from: params.from ?? env.EMAIL_FROM,
      to: Array.isArray(params.to) ? params.to : [params.to],
      subject: params.subject,
      html: params.html,
    });

    return { messageId: result.data?.id ?? '', status: 'sent' };
  }

  async validateCredentials(): Promise<boolean> {
    try {
      await this.client.domains.list();
      return true;
    } catch {
      return false;
    }
  }
}
