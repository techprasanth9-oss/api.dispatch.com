import logger from '../../utils/logger.js';
/**
 * Register a consumer for a queue with automatic ack/nack handling.
 *
 *   consume(channel, 'email.send', async (payload) => { ... });
 */
export function consume(channel, queue, handler) {
    channel.consume(queue, async (msg) => {
        if (!msg)
            return;
        try {
            const payload = JSON.parse(msg.content.toString());
            await handler(payload);
            channel.ack(msg);
        }
        catch (err) {
            logger.error({ err, queue }, `Job failed in queue '${queue}'`);
            channel.nack(msg, false, false); // Don't requeue — goes to DLQ if configured
        }
    });
    logger.info(`Consuming queue: ${queue}`);
}
