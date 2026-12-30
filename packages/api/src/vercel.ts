import { getRequestListener } from '@hono/node-server';
import { drizzle } from 'drizzle-orm/node-postgres';
import { hasText } from '@starter/core';
import { createApp } from './app.ts';
import { readCalendarSource } from './calendar/read-calendar-source.ts';
import { readReminderOptions } from './reminders/read-reminder-options.ts';

const connectionString = process.env['DATABASE_URL'];
if (!hasText(connectionString)) {
  throw new Error('Set DATABASE_URL in the Vercel production environment');
}
const database = drizzle({ connection: { connectionString, max: 2 } });
const app = createApp(database, {
  ...readReminderOptions(process.env),
  calendar: readCalendarSource(process.env),
});
export default getRequestListener(app.fetch);
