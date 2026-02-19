import mongoose from 'mongoose';
import { env } from './env.js';
import logger from '@/utils/logger.js';

export async function connectMongo(): Promise<void> {
  try {
    await mongoose.connect(env.MONGODB_URI);
    logger.info('[MongoDB] Connected successfully');
  } catch (err) {
    logger.fatal({ err }, '[MongoDB] Connection failed');
    process.exit(1);
  }
}
