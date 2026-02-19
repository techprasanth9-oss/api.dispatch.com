import amqplib from 'amqplib';
import { env } from './env.js';
import logger from '../utils/logger.js';
const QUEUES = ['email.send', 'template.compile'];
const MAX_RETRIES = 10;
const RETRY_DELAY = 5000;
let connection = null;
let channel = null;
let retries = 0;
export async function connectRabbitMQ() {
    try {
        // Append heartbeat to keep CloudAMQP free-tier connections alive
        const url = env.RABBITMQ_URL.includes('heartbeat')
            ? env.RABBITMQ_URL
            : `${env.RABBITMQ_URL}?heartbeat=30`;
        connection = await amqplib.connect(url);
        channel = await connection.createChannel();
        for (const queue of QUEUES) {
            await channel.assertQueue(queue, { durable: true });
        }
        retries = 0;
        logger.info('[RabbitMQ] Connected successfully, queues asserted');
        connection.on('close', () => {
            logger.warn('[RabbitMQ] Connection closed, reconnecting in 5s...');
            channel = null;
            connection = null;
            setTimeout(connectRabbitMQ, RETRY_DELAY);
        });
        connection.on('error', (err) => {
            logger.error({ err }, '[RabbitMQ] Connection error');
        });
    }
    catch (err) {
        retries++;
        if (retries >= MAX_RETRIES) {
            logger.fatal({ err }, '[RabbitMQ] Connection failed after max retries');
            process.exit(1);
        }
        logger.warn({ err, attempt: retries }, `[RabbitMQ] Connection failed, retrying in 5s (${retries}/${MAX_RETRIES})...`);
        setTimeout(connectRabbitMQ, RETRY_DELAY);
    }
}
export function getChannel() {
    if (!channel) {
        throw new Error('RabbitMQ channel not initialized. Call connectRabbitMQ() first.');
    }
    return channel;
}
