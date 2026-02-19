import type { OpenAPIObjectConfigure } from '@hono/zod-openapi';
import type { AppEnv } from '@/types/context.js';

export const openApiConfig: OpenAPIObjectConfigure<AppEnv, '/openapi.json'> = {
  openapi: '3.1.0',
  info: {
    title: 'MailCraft API',
    version: '1.0.0',
    description: 'API for the MailCraft email template builder platform.',
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Local development' },
  ],
  security: [],
  tags: [
    { name: 'Auth', description: 'User authentication (OTP, JWT, registration)' },
    { name: 'Workspace', description: 'Workspace CRUD and member management' },
    { name: 'Categories', description: 'Template categories within a workspace' },
    { name: 'Templates', description: 'Email template CRUD, export, preview, duplicate' },
    { name: 'Template Gallery', description: 'Browse and copy predefined templates' },
    { name: 'Blocks', description: 'Reusable email building blocks' },
    { name: 'Assets', description: 'File upload and image management' },
    { name: 'Activity Logs', description: 'Workspace activity logs' },
    { name: 'Billing', description: 'Subscription, checkout, and payment management' },
    { name: 'Billing - Webhooks', description: 'Payment provider webhook endpoints' },
    { name: 'Analytics', description: 'Workspace-level analytics and dashboards' },
    { name: 'Admin - Auth', description: 'Super-admin authentication' },
    { name: 'Admin - Workspaces', description: 'Admin workspace management' },
    { name: 'Admin - Predefined', description: 'Manage predefined templates and blocks' },
    { name: 'Admin - Analytics', description: 'Platform-wide analytics and reporting' },
  ],
};
