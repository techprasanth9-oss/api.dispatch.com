import { serve } from '@hono/node-server';
import { env } from '@/config/env.js';
import { connectMongo } from '@/config/mongoose.js';
import logger from '@/utils/logger.js';
import app from './app.js';

async function bootstrap() {
  // Only external dependency the backend requires.
  // Redis / RabbitMQ / S3 were removed — see the "MongoDB-only" bootstrap
  // refactor. When queues/cache come back (BullMQ + Redis), add them here.
  await connectMongo();

  serve({ fetch: app.fetch, port: env.PORT }, (info) => {
    logger.info(`Server running on http://localhost:${info.port}`);
  });
}

bootstrap().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
