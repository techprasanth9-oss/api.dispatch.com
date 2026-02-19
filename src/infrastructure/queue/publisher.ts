import { getChannel } from '@/config/rabbitmq.js';

/**
 * Publish a message to a RabbitMQ queue.
 * Messages are persistent (survives broker restarts).
 *
 *   await publish(QUEUES.EMAIL_SEND, { to, subject, html });
 */
export function publish(queue: string, payload: unknown): void {
  const channel = getChannel();
  channel.sendToQueue(
    queue,
    Buffer.from(JSON.stringify(payload)),
    { persistent: true },
  );
}
