import { getRequestListener } from '@hono/node-server';
import { drizzle } from 'drizzle-orm/node-postgres';
import { hasText } from '@starter/core';
import { createApp } from './app.ts';

const connectionString = process.env['DATABASE_URL'];
if (!hasText(connectionString)) {
  throw new Error('Set DATABASE_URL in the Vercel production environment');
}
const app = createApp(drizzle({ connection: { connectionString, max: 2 } }));
export default getRequestListener(app.fetch);
