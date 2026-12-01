/**
 * Local development without a real database.
 *
 *   npm run dev:local
 *
 * Starts a throwaway in-memory MongoDB, points the API at it and boots
 * the server. Data is wiped when the process stops. Sign in with any
 * email: in development the OTP code is printed in this terminal.
 * Never use this in production.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create();

// Set before the app loads: dotenv does not override variables that already exist
process.env.MONGODB_URI = mongo.getUri('mailix');
process.env.NODE_ENV = 'development';

console.log(`\n[dev:local] In-memory MongoDB at ${process.env.MONGODB_URI} (wiped on exit)`);
console.log('[dev:local] Sign in with any email; the OTP code is printed below as "OTP generated".\n');

const stop = async () => {
  await mongo.stop();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

await import('../src/index.js');
