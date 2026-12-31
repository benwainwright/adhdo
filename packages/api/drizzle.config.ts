import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: [
    './src/database/schema.ts',
    './src/database/preferences-schema.ts',
    './src/database/reminders-schema.ts',
    './src/database/calendar-schema.ts',
    './src/database/access-keys-schema.ts',
  ],
  out: './drizzle',
});
