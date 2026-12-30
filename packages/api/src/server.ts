import { serve } from '@hono/node-server';
import { createAdmin } from './accounts/create-admin.ts';
import { createApp } from './app.ts';
import type { CalendarProvider } from './calendar/calendar-provider.ts';
import { CALLBACK_PATH } from './calendar/read-calendar-source.ts';
import { openLocalDatabase } from './local-database.ts';

const DAY_MS = 86_400_000;

const localCalendar: CalendarProvider = {
  buildConsentUrl: ({ state }) =>
    `${CALLBACK_PATH}?${new URLSearchParams({ code: 'local', state }).toString()}`,
  fetchToken: () => Promise.resolve('local-only'),
  fetchEvents: (_token, now) =>
    Promise.resolve({
      kind: 'events',
      busy: [
        {
          title: 'Visiting family',
          startsAt: now.toISOString(),
          endsAt: new Date(now.getTime() + DAY_MS).toISOString(),
        },
      ],
    }),
  removeAccess: () => Promise.resolve(),
};

const database = await openLocalDatabase();
await createAdmin(database, {
  email: process.env['ADMIN_EMAIL'] ?? 'admin@example.com',
  password: process.env['ADMIN_PASSWORD'] ?? 'local-admin-only',
});
const app = createApp(database, {
  secure: false,
  cronSecret: 'local-cron-only',
  push: { publicKey: 'bG9jYWwtb25seQ', send: () => Promise.resolve({ kind: 'sent' }) },
  calendar: { provider: localCalendar, secret: 'local-calendar-only' },
});
serve({ fetch: app.fetch, port: Number(process.env['PORT'] ?? '3001') });
