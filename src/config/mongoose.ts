import mongoose from 'mongoose';
import { env } from './env.js';
import logger from '@/utils/logger.js';

export async function connectMongo(): Promise<void> {
  try {
    // Fail fast in development so the local fallback kicks in quickly
    await mongoose.connect(env.MONGODB_URI, env.NODE_ENV === 'development' ? { serverSelectionTimeoutMS: 5000 } : {});
    logger.info('[MongoDB] Connected successfully');
  } catch (err) {
    if (env.NODE_ENV === 'development' && (await connectLocalFallback(err))) return;
    logger.fatal({ err }, '[MongoDB] Connection failed');
    process.exit(1);
  }
}

/**
 * Development only: when MONGODB_URI is unreachable, run against a
 * throwaway in-memory MongoDB so the app still starts. Data is lost on
 * restart. mongodb-memory-server is a dev dependency, so this path does
 * not exist in production builds.
 */
async function connectLocalFallback(err: unknown): Promise<boolean> {
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    logger.warn(
      { reason: (err as Error)?.message },
      '[MongoDB] MONGODB_URI unreachable — starting a temporary in-memory database (data is wiped on restart)',
    );
    const mongo = await MongoMemoryServer.create();
    process.once('exit', () => void mongo.stop());
    await mongoose.connect(mongo.getUri('mailix'));
    logger.info('[MongoDB] Connected to temporary local database. Sign-in codes are printed as "OTP generated".');
    return true;
  } catch (fallbackErr) {
    logger.error({ err: fallbackErr }, '[MongoDB] Local fallback failed');
    return false;
  }
}
