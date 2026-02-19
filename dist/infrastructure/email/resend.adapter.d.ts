import type { EmailProvider, SendEmailParams, SendEmailResult } from './email.interface.js';
export declare class ResendProvider implements EmailProvider {
    private client;
    constructor(apiKey: string);
    send(params: SendEmailParams): Promise<SendEmailResult>;
    validateCredentials(): Promise<boolean>;
}
