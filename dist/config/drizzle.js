import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';
import { nanoid } from 'nanoid';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './env.js';
import logger from '../utils/logger.js';
// ── Schema (mirrors drizzle/schema.ts for runtime use) ──────────
export const superAdmins = pgTable('super_admins', {
    id: text('id').primaryKey().$defaultFn(() => nanoid()),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    password: text('password').notNull(),
    status: varchar('status', { length: 20 }).notNull().default('active'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
export const pool = new Pool({
    connectionString: env.POSTGRES_URL,
});
export const db = drizzle(pool);
export async function connectPostgres() {
    try {
        const client = await pool.connect();
        client.release();
        logger.info('[PostgreSQL] Connected successfully');
    }
    catch (err) {
        logger.fatal({ err }, '[PostgreSQL] Connection failed');
        process.exit(1);
    }
}
export async function runMigrations() {
    try {
        const __dirname = path.dirname(fileURLToPath(import.meta.url));
        const migrationsFolder = path.resolve(__dirname, '../../drizzle/migrations');
        await migrate(db, { migrationsFolder });
        logger.info('[Drizzle] Migrations completed');
    }
    catch (err) {
        logger.fatal({ err }, '[Drizzle] Migration failed');
        throw err;
    }
}
