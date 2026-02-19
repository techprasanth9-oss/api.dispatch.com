import { connectMongo } from '../config/mongoose.js';
import { connectRabbitMQ, getChannel } from '../config/rabbitmq.js';
import { QUEUES } from '../constants/queues.js';
import { consume } from '../infrastructure/queue/consumer.js';
import { handleSendEmail } from './handlers/sendEmail.handler.js';
import { handleCompileTemplate } from './handlers/compileTemplate.handler.js';
import logger from '../utils/logger.js';
async function start() {
    // Connect to required services (Redis is imported lazily via email provider / env)
    await connectMongo();
    await connectRabbitMQ();
    const channel = getChannel();
    // Prefetch 1 — process one message at a time per queue
    await channel.prefetch(1);
    // Register consumers
    consume(channel, QUEUES.EMAIL_SEND, handleSendEmail);
    consume(channel, QUEUES.TEMPLATE_COMPILE, handleCompileTemplate);
    logger.info('Worker started, consuming queues...');
}
start().catch((err) => {
    logger.fatal({ err }, 'Worker failed to start');
    process.exit(1);
});
