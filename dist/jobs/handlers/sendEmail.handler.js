import { getEmailProvider } from '../../infrastructure/email/index.js';
import logger from '../../utils/logger.js';
export async function handleSendEmail(payload) {
    const { to, subject, html } = payload;
    const provider = getEmailProvider();
    const result = await provider.send({ to, subject, html });
    logger.info({ messageId: result.messageId, to }, 'Email sent');
}
