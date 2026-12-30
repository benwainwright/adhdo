import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: [
    './src/schema.ts',
    './src/reminders-schema.ts',
    './src/calendar-schema.ts',
    './src/access-keys-schema.ts',
  ],
  out: './drizzle',
});
