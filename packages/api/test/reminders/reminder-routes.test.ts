import {
  DEFAULT_TIME_ZONE,
  engagement as engagementSchema,
  findLocalDate,
  newTask,
  preferences,
  pushStatus,
} from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { notifications } from '#src/database/reminders-schema.ts';
import { users } from '#src/database/schema.ts';
import type { Delivery } from '#src/reminders/push.ts';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const PHONE = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  name: 'iPhone',
  endpoint: 'https://web.push.apple.com/abc',
  keys: { p256dh: 'key', auth: 'auth' },
};
const SHOWN_PHONE = { id: PHONE.id, name: PHONE.name, endpoint: PHONE.endpoint };
const JOB = '/api/cron/reminders';

const succeed = (): Promise<Delivery> => Promise.resolve({ kind: 'sent' });
const createPush = () => ({ publicKey: 'public', send: vi.fn(succeed) });
const push = createPush();

it(
  'keeps the devices each person wants reminders on',
  withAccounts(
    async ({ approveAda, cookieFor, send }) => {
      await approveAda();
      const cookie = await cookieFor(ADMIN);
      const ada = await cookieFor(ADA);
      const readDevices = async (as: string) => {
        const response = await send('/api/push', { cookie: as });
        const { publicKey, devices } = pushStatus.parse(await response.json());
        expect(publicKey).toBe('public');
        return devices;
      };
      const save = (as: string, body: unknown) =>
        send('/api/push/devices', { method: 'POST', cookie: as, body });
      const removeAsAda = () =>
        send(`/api/push/devices/${PHONE.id}`, { method: 'DELETE', cookie: ada });
      expect(await readDevices(cookie)).toEqual([]);
      expect(await save(cookie, PHONE)).toHaveProperty('status', 201);
      await save(cookie, PHONE);
      expect(await readDevices(cookie)).toEqual([SHOWN_PHONE]);
      expect(await readDevices(ada)).toEqual([]);
      const elsewhere = { ...PHONE, endpoint: 'https://example.com/abc' };
      expect(await save(cookie, elsewhere)).toHaveProperty('status', 400);
      await removeAsAda();
      expect(await readDevices(cookie)).toEqual([SHOWN_PHONE]);
      await save(ada, PHONE);
      expect(await readDevices(cookie)).toEqual([]);
      await removeAsAda();
      expect(await readDevices(ada)).toEqual([]);
      expect(await send('/api/push')).toHaveProperty('status', 401);
    },
    { push: createPush() },
  ),
);

it(
  'sends a test only when there is somewhere to send it',
  withAccounts(
    async ({ cookieFor, send }) => {
      const cookie = await cookieFor(ADMIN);
      const sendTest = () => send('/api/push/test', { method: 'POST', cookie });
      expect(await sendTest()).toHaveProperty('status', 503);
      await send('/api/push/devices', { method: 'POST', cookie, body: PHONE });
      expect(await sendTest()).toHaveProperty('ok', true);
      expect(push.send).toHaveBeenCalledWith(
        expect.objectContaining({ endpoint: PHONE.endpoint }),
        expect.objectContaining({ title: 'Reminders are on' }),
      );
    },
    { push },
  ),
);

it(
  'says so when reminders haven’t been set up',
  withAccounts(
    async ({ cookieFor, send, app }) => {
      const cookie = await cookieFor(ADMIN);
      const status = await send('/api/push', { cookie });
      expect(await status.json()).toEqual({ publicKey: null, devices: [] });
      const test = await send('/api/push/test', { method: 'POST', cookie });
      expect(test.status).toBe(503);
      const headers = { authorization: 'Bearer secret' };
      expect(await app.request(JOB, { headers })).toHaveProperty('status', 503);
    },
    { cronSecret: 'secret' },
  ),
);

it(
  'runs the reminders only for the scheduler',
  withAccounts(
    async ({ app }) => {
      const runWith = (headers: Record<string, string>) => app.request(JOB, { headers });
      expect(await runWith({})).toHaveProperty('status', 403);
      expect(await runWith({ authorization: 'Bearer wrong' })).toHaveProperty('status', 403);
      const allowed = await runWith({ authorization: 'Bearer secret' });
      expect(await allowed.json()).toEqual({ sent: 0, failures: 0 });
      expect(allowed.headers.get('cache-control')).toContain('no-store');
    },
    { cronSecret: 'secret', push: createPush() },
  ),
);

it(
  'tells the scheduler when something went wrong',
  withAccounts(
    async ({ app, cookieFor, send }) => {
      const cookie = await cookieFor(ADMIN);
      await send('/api/push/devices', { method: 'POST', cookie, body: PHONE });
      const anyTime = { deadlineTime: '00:00', quietFrom: '00:00', quietUntil: '00:00' };
      const onlyDeadlines = {
        weeklyDay: null,
        firstMidweekDay: null,
        secondMidweekDay: null,
        inboxDay: null,
      };
      const body = preferences.parse({ ...anyTime, ...onlyDeadlines });
      await send('/api/preferences', { method: 'PUT', cookie, body });
      const dueDate = findLocalDate(new Date(), DEFAULT_TIME_ZONE);
      const task = newTask.parse({ id: PHONE.id, title: 'File tax return', dueDate });
      await send('/api/tasks', { method: 'POST', cookie, body: task });
      const response = await app.request(JOB, { headers: { authorization: 'Bearer secret' } });
      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({ sent: 0, failures: 1 });
    },
    {
      cronSecret: 'secret',
      push: { publicKey: 'public', send: () => Promise.reject(new Error('Broken')) },
    },
  ),
);

it(
  'refuses every scheduler when there is no secret',
  withAccounts(async ({ app }) => {
    const headers = { authorization: 'Bearer ' };
    expect(await app.request(JOB, { headers })).toHaveProperty('status', 403);
  }),
);

it(
  'remembers that a reminder was opened or snoozed, without calling that activity',
  withAccounts(async ({ approveAda, cookieFor, database, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    const accounts = await database.select().from(users);
    const ownerId = String(accounts.find(({ email }) => email === ADMIN.email)?.id);
    const at = new Date();
    const values = { ownerId, kind: 'midweek', key: 'midweek', state: 'sent' } as const;
    const [reminder] = await database
      .insert(notifications)
      .values({ ...values, dueAt: at, expiresAt: at, attempts: 2 })
      .returning();
    const answer = (as: string, action: string) =>
      send(`/api/notifications/${String(reminder?.id)}/${action}`, { method: 'POST', cookie: as });
    const readReminder = async () => {
      const [row] = await database.select().from(notifications);
      return row;
    };
    const readActivity = async () => {
      const response = await send('/api/engagement', { cookie });
      return engagementSchema.parse(await response.json());
    };
    const before = await readActivity();
    await answer(ada, 'opened');
    await answer(ada, 'snooze');
    expect(await readReminder()).toEqual(reminder);
    expect(await answer(cookie, 'opened')).toHaveProperty('ok', true);
    expect(await readReminder()).toHaveProperty('openedAt', expect.any(Date));
    expect(await answer(cookie, 'snooze')).toHaveProperty('ok', true);
    const snoozed = await readReminder();
    expect(snoozed).toMatchObject({ state: 'pending', attempts: 0 });
    expect(Number(snoozed?.dueAt)).toBeGreaterThan(at.getTime() + 3_500_000);
    expect(await readActivity()).toEqual(before);
  }),
);
