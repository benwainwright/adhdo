import { drizzle } from 'drizzle-orm/node-postgres';
import { hasText } from '@starter/core';
import { createAdmin } from '#src/accounts/create-admin.ts';

const connectionString = process.env['DATABASE_URL_UNPOOLED'];
if (!hasText(connectionString)) {
  throw new Error('Provide a direct PostgreSQL URL in DATABASE_URL_UNPOOLED');
}
const database = drizzle(connectionString);
try {
  await createAdmin(database, {
    email: process.env['ADMIN_EMAIL'],
    password: process.env['ADMIN_PASSWORD'],
  });
} finally {
  await database.$client.end();
}
