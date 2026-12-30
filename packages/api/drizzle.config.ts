import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/schema.ts', './src/reminders-schema.ts', './src/calendar-schema.ts'],
  out: './drizzle',
});
