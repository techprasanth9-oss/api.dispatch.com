import type { Channel } from 'amqplib';
/**
 * Register a consumer for a queue with automatic ack/nack handling.
 *
 *   consume(channel, 'email.send', async (payload) => { ... });
 */
export declare function consume(channel: Channel, queue: string, handler: (payload: Record<string, unknown>) => Promise<void>): void;
