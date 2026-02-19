/**
 * Generate OpenAPI spec + Postman collection from the running app definition.
 *
 * Usage:  npx tsx scripts/generate-postman.ts
 * Output: docs/openapi.json, docs/mailcraft-api.postman_collection.json
 */

import fs from 'node:fs';
import path from 'node:path';

const docsDir = path.resolve(__dirname, '../docs');

async function main() {
  // Dynamically import the app to get the OpenAPI spec without booting the server
  const { default: app } = await import('../src/app.js');

  // ── 1. Extract the OpenAPI 3.1 spec ────────────────────────────────
  const spec = app.getOpenAPI31Document({
    openapi: '3.1.0',
    info: {
      title: 'MailCraft API',
      version: '1.0.0',
      description: 'API for the MailCraft email template builder platform.',
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Local development' },
    ],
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
  });

  // Write the OpenAPI JSON spec
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }

  const specPath = path.join(docsDir, 'openapi.json');
  fs.writeFileSync(specPath, JSON.stringify(spec, null, 2), 'utf-8');
  console.log(`OpenAPI spec written to ${specPath}`);

  // ── 2. Convert to Postman collection ───────────────────────────────
  const postmanConverter = await import('openapi-to-postmanv2');
  const convert = postmanConverter.default?.convert ?? postmanConverter.convert;

  return new Promise<void>((resolve, reject) => {
    convert(
      { type: 'json', data: spec },
      {
        folderStrategy: 'Tags',
        requestParametersResolution: 'Schema',
        optimizeConversion: false,
        stackLimit: 50,
      },
      (err: { message: string } | null, result: any) => {
        if (err) {
          reject(new Error(err.message));
          return;
        }

        if (!result.result) {
          reject(new Error(`Conversion failed: ${result.reason}`));
          return;
        }

        const collection = result.output[0].data;

        // Inject Postman variables
        collection.variable = [
          { key: 'baseUrl', value: 'http://localhost:3000', type: 'string' },
          { key: 'bearerToken', value: '', type: 'string' },
          { key: 'adminToken', value: '', type: 'string' },
        ];

        // Replace hardcoded server URL with {{baseUrl}}
        const collectionStr = JSON.stringify(collection, null, 2).replace(
          /http:\/\/localhost:3000/g,
          '{{baseUrl}}',
        );

        const collectionPath = path.join(docsDir, 'mailcraft-api.postman_collection.json');
        fs.writeFileSync(collectionPath, collectionStr, 'utf-8');
        console.log(`Postman collection written to ${collectionPath}`);
        resolve();
      },
    );
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Generation failed:', err);
    process.exit(1);
  });
