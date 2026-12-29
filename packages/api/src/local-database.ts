import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

export async function openLocalDatabase() {
  const database = drizzle();
  await migrate(database, {
    migrationsFolder: fileURLToPath(new URL('../drizzle/', import.meta.url)),
  });
  await database.execute('SELECT public.install_revision_triggers()');
  return database;
}
