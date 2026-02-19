import { env } from '@/config/env.js';
import { ResendProvider } from './resend.adapter.js';
import type { EmailProvider } from './email.interface.js';

/**
 * Factory to get the email provider.
 * Phase 1: always returns Resend with our platform key.
 * Phase 2: resolves to the workspace's configured ESP.
 */
export function getEmailProvider(): EmailProvider {
  return new ResendProvider(env.RESEND_API_KEY);
}
