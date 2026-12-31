import { newTask, preferences, type Preferences } from '@starter/core';
import { asc, eq } from 'drizzle-orm';
import { expect, it, vi } from 'bun:test';
import { createAppData } from '#src/data/app-data.ts';
import { notifications } from '#src/database/reminders-schema.ts';
import { users } from '#src/database/schema.ts';
import type { Delivery } from '#src/reminders/push.ts';
import { runReminders } from '#src/reminders/run-reminders.ts';
import { ADMIN, accountsApp } from '#test/support/accounts-app.ts';

const TUESDAY_EVENING = '2027-01-05T19:05:00Z';
const SENT: Delivery = { kind: 'sent' };
const BROKEN: Delivery = { kind: 'failed', error: 'The push service answered 500' };

const PHONE = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  name: 'iPhone',
  endpoint: 'https://web.push.apple.com/abc',
  keys: { p256dh: 'key', auth: 'auth' },
};
const LAPTOP = {
  ...PHONE,
  id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  name: 'Mac',
  endpoint: 'https://fcm.googleapis.com/abc',
};
const TAX = newTask.parse({
  id: '7d205e30-ac77-4e20-9f51-3b4c5d6e7f80',
  title: 'File tax return',
  dueDate: '2027-01-06',
});

async function createScene(choices: Partial<Preferences> = {}) {
  const { database } = await accountsApp();
  const data = createAppData(database);
  const accounts = await database.select().from(users).where(eq(users.email, ADMIN.email));
  const ownerId = String(accounts[0]?.id);
  await data.pushDevices.saveDevice(ownerId, PHONE);
  await data.preferences.savePreferences(ownerId, preferences.parse(choices));
  const send = vi.fn((): Promise<Delivery> => Promise.resolve(SENT));
  const runAt = (instant: string) =>
    runReminders({ data, push: { publicKey: 'public', send }, now: new Date(instant) });
  const listReminders = () =>
    database.select().from(notifications).orderBy(asc(notifications.dueAt));
  return { database, data, ownerId, send, runAt, listReminders };
}

type Scene = Awaited<ReturnType<typeof createScene>>;

const withScene =
  (check: (scene: Scene) => Promise<void>, choices?: Partial<Preferences>) => async () => {
    const scene = await createScene(choices);
    try {
      await check(scene);
    } finally {
      await scene.database.$client.close();
    }
  };

it(
  'sends each reminder once, however often the job runs',
  withScene(async ({ send, runAt, listReminders }) => {
    const runs = await Promise.all([runAt(TUESDAY_EVENING), runAt(TUESDAY_EVENING)]);
    expect(runs.map(({ sent }) => sent).toSorted((first, second) => first - second)).toEqual([
      0, 1,
    ]);
    await runAt('2027-01-05T19:20:00Z');
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ endpoint: PHONE.endpoint }),
      expect.objectContaining({ title: 'Got a little energy?', card: 'midweek', url: '/' }),
    );
    expect(await listReminders()).toMatchObject([
      { key: 'midweek:2027-01-05', state: 'sent', attempts: 1, leaseUntil: null },
    ]);
  }),
);

it(
  'suggests one small thing midweek, and names it only for someone who wants that',
  withScene(async ({ data, ownerId, send, runAt }) => {
    const dentist = newTask.parse({ id: TAX.id, title: 'Book the dentist', estimateMinutes: 10 });
    await data.tasks.saveTaskOnce(ownerId, dentist);
    await runAt(TUESDAY_EVENING);
    const url = `/?suggest=${TAX.id}`;
    const rest = 'would take about 10 minutes. Resting is a fine answer too.';
    const unnamed = { url, body: `One small thing ${rest}` };
    expect(send).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining(unnamed));
    await data.preferences.savePreferences(ownerId, preferences.parse({ showsNames: true }));
    await runAt('2027-01-07T19:05:00Z');
    const named = { url, body: `“Book the dentist” ${rest}` };
    expect(send).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining(named));
  }),
);

it(
  'tries again later when nothing got through, then gives up',
  withScene(async ({ send, runAt, listReminders }) => {
    send.mockResolvedValue(BROKEN);
    await runAt(TUESDAY_EVENING);
    await runAt('2027-01-05T19:10:00Z');
    expect(send).toHaveBeenCalledTimes(1);
    expect(await listReminders()).toMatchObject([
      { state: 'pending', lastError: 'The push service answered 500' },
    ]);
    await runAt('2027-01-05T19:20:00Z');
    await runAt('2027-01-05T19:45:00Z');
    await runAt('2027-01-05T20:30:00Z');
    expect(send).toHaveBeenCalledTimes(4);
    expect(await listReminders()).toMatchObject([{ state: 'failed', attempts: 4 }]);
    await runAt('2027-01-05T21:15:00Z');
    expect(send).toHaveBeenCalledTimes(4);
  }),
);

it(
  'doesn’t repeat itself when only one of two devices failed',
  withScene(async ({ data, ownerId, send, runAt, listReminders }) => {
    await data.pushDevices.saveDevice(ownerId, LAPTOP);
    send.mockResolvedValueOnce(BROKEN);
    await runAt(TUESDAY_EVENING);
    expect(await listReminders()).toMatchObject([{ state: 'sent', lastError: null }]);
  }),
);

it(
  'forgets a device that has gone',
  withScene(async ({ data, ownerId, send, runAt, listReminders }) => {
    send.mockResolvedValue({ kind: 'gone' });
    await runAt(TUESDAY_EVENING);
    expect(await data.pushDevices.listDevices(ownerId)).toEqual([]);
    expect(await listReminders()).toMatchObject([
      { state: 'failed', lastError: 'No device to send it to' },
    ]);
  }),
);

it(
  'picks up a reminder that was abandoned halfway, unless it is too late',
  withScene(async ({ database, send, runAt, listReminders }) => {
    send.mockRejectedValueOnce(new Error('Crashed'));
    expect(await runAt(TUESDAY_EVENING)).toEqual({ sent: 0, failures: 1 });
    expect(await listReminders()).toMatchObject([{ state: 'sending' }]);
    expect(await runAt('2027-01-05T19:07:00Z')).toEqual({ sent: 0, failures: 0 });
    expect(await runAt('2027-01-05T19:20:00Z')).toEqual({ sent: 1, failures: 0 });
    await database.update(notifications).set({ state: 'pending' });
    await runAt('2027-01-06T10:00:00Z');
    expect(await listReminders()).toMatchObject([{ state: 'expired' }]);
  }),
);

it(
  'drops a waiting reminder that has already been answered',
  withScene(async ({ data, ownerId, send, runAt, listReminders }) => {
    send.mockResolvedValue(BROKEN);
    await runAt(TUESDAY_EVENING);
    await data.checkIns.saveCheckInOnce(ownerId, {
      id: PHONE.id,
      kind: 'energy',
      energy: 'low',
      minutes: null,
      on: '2027-01-05',
    });
    await runAt('2027-01-05T19:20:00Z');
    expect(send).toHaveBeenCalledTimes(1);
    expect(await listReminders()).toMatchObject([{ state: 'skipped' }]);
  }),
);

const EARLY = { deadlineTime: '07:00', firstMidweekDay: null, secondMidweekDay: null } as const;

it(
  'holds a deadline until quiet hours end',
  withScene(async ({ data, ownerId, send, runAt, listReminders }) => {
    await data.tasks.saveTaskOnce(ownerId, TAX);
    await runAt('2027-01-05T07:15:00Z');
    expect(send).not.toHaveBeenCalled();
    expect(await listReminders()).toMatchObject([{ state: 'pending', attempts: 0 }]);
    await runAt('2027-01-05T08:30:00Z');
    expect(send).toHaveBeenCalledTimes(1);
  }, EARLY),
);

it(
  'lets a deadline through quiet hours for someone who wants that',
  withScene(
    async ({ data, ownerId, send, runAt }) => {
      await data.tasks.saveTaskOnce(ownerId, TAX);
      await runAt('2027-01-05T07:15:00Z');
      expect(send).toHaveBeenCalledTimes(1);
    },
    { ...EARLY, deadlinesIgnoreQuiet: true },
  ),
);

it(
  'plans nothing for someone with nowhere to send it',
  withScene(async ({ data, ownerId, runAt, listReminders }) => {
    await data.pushDevices.deleteDevice(ownerId, PHONE.id);
    await runAt(TUESDAY_EVENING);
    expect(await listReminders()).toEqual([]);
  }),
);
