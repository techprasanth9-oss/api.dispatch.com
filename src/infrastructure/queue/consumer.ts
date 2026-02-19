import type { Channel, ConsumeMessage } from 'amqplib';
import logger from '@/utils/logger.js';

/**
 * Register a consumer for a queue with automatic ack/nack handling.
 *
 *   consume(channel, 'email.send', async (payload) => { ... });
 */
export function consume(
  channel: Channel,
  queue: string,
  handler: (payload: Record<string, unknown>) => Promise<void>,
): void {
  channel.consume(queue, async (msg: ConsumeMessage | null) => {
    if (!msg) return;

    try {
      const payload = JSON.parse(msg.content.toString()) as Record<string, unknown>;
      await handler(payload);
      channel.ack(msg);
    } catch (err) {
      logger.error({ err, queue }, `Job failed in queue '${queue}'`);
      channel.nack(msg, false, false); // Don't requeue — goes to DLQ if configured
    }
  });

  logger.info(`Consuming queue: ${queue}`);
}
