export interface SendEmailParams {
    to: string | string[];
    from?: string;
    subject: string;
    html: string;
    replyTo?: string;
}
export interface SendEmailResult {
    messageId: string;
    status: 'sent' | 'failed';
}
export interface EmailProvider {
    send(params: SendEmailParams): Promise<SendEmailResult>;
    validateCredentials(): Promise<boolean>;
}
