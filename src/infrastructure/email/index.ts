import { env } from '@/config/env.js';
import { ResendProvider } from './resend.adapter.js';
import type { EmailProvider } from './email.interface.js';

/**
 * Resolve the email provider for an outbound send.
 *
 * If a `workspaceId` is passed and that workspace has an active BYO-ESP
 * connection, we use it (with its own credentials + from address).
 * Otherwise fall back to the platform Resend account read from env.
 *
 * The workspace lookup is done inside a lazy import so callers that
 * don't need per-workspace routing (like OTP send) skip the DB hit.
 */

let platformDefault: EmailProvider | null = null;

function getPlatformDefault(): EmailProvider {
  if (!platformDefault) platformDefault = new ResendProvider(env.RESEND_API_KEY);
  return platformDefault;
}

/**
 * @deprecated Use `resolveEmailProvider(workspaceId)` when a workspace is
 * available so BYO-ESP connections take precedence. Kept for callers that
 * genuinely have no workspace context (e.g. pre-signup OTP delivery).
 */
export function getEmailProvider(): EmailProvider {
  return getPlatformDefault();
}

export async function resolveEmailProvider(
  workspaceId?: string | null,
): Promise<EmailProvider> {
  if (!workspaceId) return getPlatformDefault();
  // Lazy import to avoid circular deps (esp.service → workspace models → …)
  const { getActiveForWorkspace } = await import('@/modules/esp/esp.service.js');
  const active = await getActiveForWorkspace(workspaceId);
  return active?.adapter ?? getPlatformDefault();
}
