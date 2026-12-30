import { createHash, timingSafeEqual } from 'node:crypto';
import { hasText, newPushDevice, pushStatus, type NewPushDevice } from '@starter/core';
import { Hono, type Context, type MiddlewareHandler } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { declareNoEtag } from '#src/app/answer-not-modified.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import { readPathId } from '#src/app/path-id.ts';
import type { CalendarSource } from '#src/calendar/calendar-provider.ts';
import type { AppData, WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';
import type { Push } from './push.ts';
import { runReminders } from './run-reminders.ts';

export interface ReminderOptions {
  readonly push?: Push | undefined;
  readonly cronSecret?: string | undefined;
  readonly calendar?: CalendarSource | undefined;
}

const TEST_MESSAGE = {
  title: 'Reminders are on',
  body: 'This is what one looks like.',
  url: '/settings',
  card: 'test',
};

const hashText = (text: string) => createHash('sha256').update(text).digest();

const requireCronSecret =
  (secret: string | undefined): MiddlewareHandler =>
  async (context, next) => {
    const sent = context.req.header('authorization') ?? '';
    return hasText(secret) && timingSafeEqual(hashText(sent), hashText(`Bearer ${secret}`))
      ? next()
      : context.json({ error: 'Only the scheduler can do this' }, HttpStatus.Forbidden);
  };

const findStatusWith = (withData: WithAppData, publicKey: string | null) =>
  withData(
    { read: ['pushDevices'], addToEtag: () => publicKey },
    async ({ pushDevices }, context: Context<SessionEnvironment>) => {
      const devices = await pushDevices.listDevices(findOwner(context));
      return context.json(pushStatus.parse({ publicKey, devices }), HttpStatus.Ok);
    },
  );

const saveDeviceWith = (withData: WithAppData) =>
  withData(
    { write: ['pushDevices'] },
    async ({ pushDevices }, context: JsonContext<NewPushDevice, SessionEnvironment>) => {
      await pushDevices.saveDevice(findOwner(context), context.req.valid('json'));
      return context.json({ ok: true }, HttpStatus.Created);
    },
  );

const deleteDeviceWith = (withData: WithAppData) =>
  withData(
    { write: ['pushDevices'] },
    async ({ pushDevices }, context: Context<SessionEnvironment>) => {
      await pushDevices.deleteDevice(findOwner(context), readPathId(context));
      return context.json({ ok: true }, HttpStatus.Ok);
    },
  );

const sendTestWith = (withData: WithAppData, push: Push | undefined) =>
  withData(
    { read: ['pushDevices'] },
    async ({ pushDevices }, context: Context<SessionEnvironment>) => {
      const devices = await pushDevices.listDevices(findOwner(context));
      const deliveries = await Promise.all(
        push ? devices.map((device) => push.send(device, TEST_MESSAGE)) : [],
      );
      return deliveries.some(({ kind }) => kind === 'sent')
        ? context.json({ ok: true }, HttpStatus.Ok)
        : context.json({ error: 'It couldn’t be sent' }, HttpStatus.Unavailable);
    },
  );

const answerWith = (withData: WithAppData, answer: 'updateToSnoozed' | 'updateToOpened') =>
  withData(
    { write: ['notifications'] },
    async ({ notifications }, context: Context<SessionEnvironment>) => {
      const details = { id: readPathId(context), now: new Date() };
      await (answer === 'updateToSnoozed'
        ? notifications.updateToSnoozed(findOwner(context), details)
        : notifications.updateToOpened(findOwner(context), details));
      return context.json({ ok: true }, HttpStatus.Ok);
    },
  );

const runWith =
  (data: AppData, { push, calendar }: ReminderOptions) =>
  async (context: Context) => {
    if (!push) {
      return context.json({ error: 'Reminders aren’t set up' }, HttpStatus.Unavailable);
    }
    const result = await runReminders({ data, push, calendar, now: new Date() });
    return context.json(result, result.failures > 0 ? HttpStatus.ServerError : HttpStatus.Ok);
  };

export const createReminderRoutes = (
  { data, withData }: { data: AppData; withData: WithAppData },
  { push, cronSecret, calendar }: ReminderOptions,
) =>
  new Hono()
    .get('/api/push', findStatusWith(withData, push?.publicKey ?? null))
    .post('/api/push/devices', validateJsonBody(newPushDevice), saveDeviceWith(withData))
    .delete('/api/push/devices/:id', deleteDeviceWith(withData))
    .post('/api/push/test', sendTestWith(withData, push))
    .post('/api/notifications/:id/snooze', answerWith(withData, 'updateToSnoozed'))
    .post('/api/notifications/:id/opened', answerWith(withData, 'updateToOpened'))
    .get(
      '/api/cron/reminders',
      declareNoEtag,
      requireCronSecret(cronSecret),
      runWith(data, { push, calendar }),
    );
