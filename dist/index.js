import { serve } from '@hono/node-server';
import { env } from '@/config/env.js';
import { connectMongo } from '@/config/mongoose.js';
import { connectPostgres, runMigrations } from '@/config/drizzle.js';
import { connectRabbitMQ, getChannel } from '@/config/rabbitmq.js';
import { consume } from '@/infrastructure/queue/consumer.js';
import { QUEUES } from '@/constants/queues.js';
import { handleSendEmail } from '@/jobs/handlers/sendEmail.handler.js';
import { handleCompileTemplate } from '@/jobs/handlers/compileTemplate.handler.js';
import logger from '@/utils/logger.js';
import app from './app.js';
async function bootstrap() {
    // Connect infrastructure in sequence — fail fast on any error
    await connectMongo();
    await connectPostgres();
    // Redis connects eagerly on import — its events are handled in config/redis.ts
    await connectRabbitMQ();
    // Run Drizzle migrations (creates/updates Postgres tables)
    await runMigrations();
    // Start queue consumers inline (no separate worker process needed)
    const channel = getChannel();
    await channel.prefetch(1);
    consume(channel, QUEUES.EMAIL_SEND, handleSendEmail);
    consume(channel, QUEUES.TEMPLATE_COMPILE, handleCompileTemplate);
    logger.info('[Worker] Queue consumers started inline');
    // Start HTTP server
    serve({ fetch: app.fetch, port: env.PORT }, (info) => {
        logger.info(`Server running on http://localhost:${info.port}`);
    });
}
bootstrap().catch((err) => {
    logger.fatal({ err }, 'Failed to start server');
    process.exit(1);
});
