import { USUAL_PREFERENCES } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { makeEncrypted } from '#src/calendar/secret-box.ts';
import { createAppData } from '#src/data/app-data.ts';
import type { Delivery } from '#src/reminders/push.ts';
import { runReminders } from '#src/reminders/run-reminders.ts';
import { users } from '#src/schema.ts';
import { withAccounts } from '#test/support/accounts-app.ts';
import { fakeCalendar } from '#test/support/fake-calendar.ts';

const PHONE = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  name: 'iPhone',
  endpoint: 'https://web.push.apple.com/abc',
  keys: { p256dh: 'key', auth: 'auth' },
};

it(
  'checks the calendar before an ordinary reminder, and keeps quiet on a busy evening',
  withAccounts(async ({ database }) => {
    const data = createAppData(database);
    const [account] = await database.select().from(users);
    const ownerId = String(account?.id);
    const { provider, source } = fakeCalendar();
    await data.pushDevices.saveDevice(ownerId, PHONE);
    await data.preferences.savePreferences(ownerId, USUAL_PREFERENCES);
    const box = { secret: source.secret, ownerId };
    await data.calendars.saveCalendar(ownerId, makeEncrypted(box, 'refresh-token'));
    const send = vi.fn((): Promise<Delivery> => Promise.resolve({ kind: 'sent' }));
    const push = { publicKey: 'public', send };
    const runAt = (instant: string) =>
      runReminders({ data, push, calendar: source, now: new Date(instant) });
    await runAt('2027-01-05T19:05:00Z');
    expect(send).not.toHaveBeenCalled();
    provider.fetchEvents.mockResolvedValue({ kind: 'events', busy: [] });
    expect(await runAt('2027-01-05T19:20:00Z')).toEqual({ sent: 1, failures: 0 });
  }),
);
