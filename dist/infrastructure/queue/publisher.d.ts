/**
 * Publish a message to a RabbitMQ queue.
 * Messages are persistent (survives broker restarts).
 *
 *   await publish(QUEUES.EMAIL_SEND, { to, subject, html });
 */
export declare function publish(queue: string, payload: unknown): void;
