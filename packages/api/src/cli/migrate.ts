import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { hasText } from '@starter/core';

const connectionString = process.env['DATABASE_URL_UNPOOLED'];
if (!hasText(connectionString)) {
  throw new Error('Provide a direct PostgreSQL URL in DATABASE_URL_UNPOOLED');
}
const database = drizzle(connectionString);
try {
  await migrate(database, { migrationsFolder: './drizzle' });
  await database.execute('SELECT public.install_revision_triggers()');
} finally {
  await database.$client.end();
}
