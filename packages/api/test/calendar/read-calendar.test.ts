import { eq } from 'drizzle-orm';
import { expect, it } from 'bun:test';
import { readCalendar } from '#src/calendar/read-calendar.ts';
import { makeEncrypted, readEncrypted } from '#src/calendar/secret-box.ts';
import { createAppData } from '#src/data/app-data.ts';
import { calendars } from '#src/database/calendar-schema.ts';
import { users } from '#src/database/schema.ts';
import { ADMIN, accountsApp } from '#test/support/accounts-app.ts';
import { DINNER, fakeCalendar } from '#test/support/fake-calendar.ts';

const FIRST = '2027-01-05T18:00:00.000Z';

async function createScene() {
  const { database } = await accountsApp();
  const data = createAppData(database);
  const accounts = await database.select().from(users).where(eq(users.email, ADMIN.email));
  const ownerId = String(accounts[0]?.id);
  const { provider, source } = fakeCalendar();
  const box = { secret: source.secret, ownerId };
  await data.calendars.saveCalendar(ownerId, makeEncrypted(box, 'refresh-token'));
  const readAt = (instant: string, from: typeof source | undefined = source) =>
    readCalendar({ calendars: data.calendars, source: from }, { ownerId, now: new Date(instant) });
  return { database, data, ownerId, provider, source, readAt };
}

type Scene = Awaited<ReturnType<typeof createScene>>;

const withScene = (check: (scene: Scene) => Promise<void>) => async () => {
  const scene = await createScene();
  try {
    await check(scene);
  } finally {
    await scene.database.$client.close();
  }
};

it(
  'asks again after a quarter of an hour, and not before',
  withScene(async ({ provider, readAt }) => {
    const connected = { kind: 'connected' as const, busy: [DINNER] };
    expect(await readAt(FIRST)).toEqual({ ...connected, checkedAt: FIRST });
    expect(provider.fetchEvents).toHaveBeenCalledWith('refresh-token', new Date(FIRST));
    expect(await readAt('2027-01-05T18:14:59.000Z')).toEqual({ ...connected, checkedAt: FIRST });
    expect(provider.fetchEvents).toHaveBeenCalledTimes(1);
    const later = '2027-01-05T18:15:00.000Z';
    expect(await readAt(later)).toEqual({ ...connected, checkedAt: later });
  }),
);

it(
  'keeps what it knew, and when, while the calendar can’t be reached',
  withScene(async ({ provider, readAt }) => {
    provider.fetchEvents.mockResolvedValueOnce({ kind: 'failed' });
    expect(await readAt(FIRST)).toEqual({ kind: 'connected', checkedAt: null, busy: [] });
    await readAt(FIRST);
    provider.fetchEvents.mockResolvedValueOnce({ kind: 'failed' });
    expect(await readAt('2027-01-05T20:00:00.000Z')).toEqual({
      kind: 'connected',
      checkedAt: FIRST,
      busy: [DINNER],
    });
  }),
);

it(
  'stops asking once access is withdrawn, until it is connected again',
  withScene(async ({ data, ownerId, provider, source, readAt }) => {
    provider.fetchEvents.mockResolvedValueOnce({ kind: 'refused' });
    expect(await readAt(FIRST)).toHaveProperty('kind', 'lapsed');
    expect(await readAt('2027-01-06T18:00:00.000Z')).toHaveProperty('kind', 'lapsed');
    expect(provider.fetchEvents).toHaveBeenCalledTimes(1);
    const box = { secret: source.secret, ownerId };
    await data.calendars.saveCalendar(ownerId, makeEncrypted(box, 'new-token'));
    expect(await readAt(FIRST)).toHaveProperty('kind', 'connected');
  }),
);

it(
  'needs connecting again if the secret has changed, without asking Google',
  withScene(async ({ provider, source, readAt }) => {
    await readAt(FIRST);
    const later = '2027-01-05T19:00:00.000Z';
    expect(await readAt(later, { ...source, secret: 'other' })).toEqual({
      kind: 'lapsed',
      checkedAt: FIRST,
      busy: [],
    });
    expect(provider.fetchEvents).toHaveBeenCalledTimes(1);
  }),
);

it(
  'doesn’t bring back a calendar that was disconnected while it was being read',
  withScene(async ({ database, data, ownerId, provider, readAt }) => {
    provider.fetchEvents.mockImplementationOnce(async () => {
      await data.calendars.deleteCalendar(ownerId);
      return { kind: 'events', busy: [DINNER] };
    });
    await readAt(FIRST);
    expect(await database.select().from(calendars)).toEqual([]);
    expect(await readAt(FIRST)).toEqual({ kind: 'disconnected', checkedAt: null, busy: [] });
  }),
);

it(
  'stores nothing readable',
  withScene(async ({ database, readAt }) => {
    await readAt(FIRST);
    const stored = JSON.stringify(await database.select().from(calendars));
    expect(stored).not.toMatch(/dinner|sam|refresh-token/i);
  }),
);

it('only opens a secret for the person it belongs to', () => {
  const box = { secret: 'secret', ownerId: 'ada' };
  const encrypted = makeEncrypted(box, 'Dîner');
  expect(readEncrypted(box, encrypted)).toBe('Dîner');
  expect(makeEncrypted(box, 'Dîner')).not.toBe(encrypted);
  expect(readEncrypted({ ...box, ownerId: 'grace' }, encrypted)).toBeUndefined();
  expect(readEncrypted(box, 'nonsense')).toBeUndefined();
});
