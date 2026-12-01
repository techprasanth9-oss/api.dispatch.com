import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // Dummy values so unit tests never need real secrets or a database
    env: {
      NODE_ENV: 'development',
      MONGODB_URI: 'mongodb://localhost:27017/mailix-test',
      JWT_SECRET: 'test-jwt-secret-test-jwt-secret-1234',
      ADMIN_JWT_SECRET: 'test-admin-secret-test-admin-secret-1',
      RESEND_API_KEY: 'test',
      EMAIL_FROM: 'test@example.com',
      ALLOWED_ORIGINS: 'http://localhost:3000',
    },
  },
});
