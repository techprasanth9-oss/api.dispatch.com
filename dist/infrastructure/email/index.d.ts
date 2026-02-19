import type { EmailProvider } from './email.interface.js';
/**
 * Factory to get the email provider.
 * Phase 1: always returns Resend with our platform key.
 * Phase 2: resolves to the workspace's configured ESP.
 */
export declare function getEmailProvider(): EmailProvider;
