import { serve } from '@hono/node-server';
import { createAdmin } from './accounts/create-admin.ts';
import { createApp } from './app.ts';
import { openLocalDatabase } from './local-database.ts';

const database = await openLocalDatabase();
await createAdmin(database, {
  email: process.env['ADMIN_EMAIL'] ?? 'admin@example.com',
  password: process.env['ADMIN_PASSWORD'] ?? 'local-admin-only',
});
const app = createApp(database, {
  secure: false,
  cronSecret: 'local-cron-only',
  push: { publicKey: 'bG9jYWwtb25seQ', send: () => Promise.resolve({ kind: 'sent' }) },
});
serve({ fetch: app.fetch, port: Number(process.env['PORT'] ?? '3001') });
