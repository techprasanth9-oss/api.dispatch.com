import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db } from '../src/config/drizzle.js';
import logger from '../src/utils/logger.js';

export async function runMigrations(): Promise<void> {
  try {
    await migrate(db, { migrationsFolder: './drizzle/migrations' });
    logger.info('[Drizzle] Migrations completed');
  } catch (err) {
    logger.fatal({ err }, '[Drizzle] Migration failed');
    throw err;
  }
}
