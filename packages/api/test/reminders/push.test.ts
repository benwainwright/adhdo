import { createECDH } from 'node:crypto';
import { expect, it, vi } from 'bun:test';
import { WebPushError } from 'web-push';
import { createWebPush, derivePublicKey } from '#src/reminders/push.ts';
import { readReminderOptions } from '#src/reminders/read-reminder-options.ts';

const createPrivateKey = () => {
  const curve = createECDH('prime256v1');
  curve.generateKeys();
  return {
    privateKey: curve.getPrivateKey('base64url'),
    publicKey: curve.getPublicKey('base64url'),
  };
};

const DEVICE = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  ownerId: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  name: 'iPhone',
  endpoint: 'https://web.push.apple.com/abc',
  p256dh: 'key',
  auth: 'auth',
  createdAt: new Date(),
};

const refuse = (status: number) => () =>
  Promise.reject(new WebPushError('No', status, {}, '', DEVICE.endpoint));

const send = async (deliver: () => Promise<never>) => {
  const { privateKey } = createPrivateKey();
  const push = createWebPush({ privateKey, subject: 'https://localhost', deliver });
  return push.send(DEVICE, { title: 'Hello' });
};

it('sends a message signed with the app’s own key', async () => {
  const { privateKey, publicKey } = createPrivateKey();
  const deliver = vi.fn(() => Promise.resolve({ statusCode: 201, body: '', headers: {} }));
  const push = createWebPush({ privateKey, subject: 'https://localhost', deliver });
  expect(push.publicKey).toBe(publicKey);
  expect(derivePublicKey(privateKey)).toBe(publicKey);
  expect(await push.send(DEVICE, { title: 'Hello' })).toEqual({ kind: 'sent' });
  expect(deliver).toHaveBeenCalledWith(
    { endpoint: DEVICE.endpoint, keys: { p256dh: 'key', auth: 'auth' } },
    '{"title":"Hello"}',
    expect.objectContaining({
      vapidDetails: { subject: 'https://localhost', publicKey, privateKey },
    }),
  );
});

it('tells a device that has gone from one that can’t be reached for now', async () => {
  expect(await send(refuse(404))).toEqual({ kind: 'gone' });
  expect(await send(refuse(410))).toEqual({ kind: 'gone' });
  expect(await send(refuse(500))).toEqual({
    kind: 'failed',
    error: 'The push service answered 500',
  });
  expect(await send(() => Promise.reject(new Error('offline')))).toEqual({
    kind: 'failed',
    error: 'No answer from the push service',
  });
});

it('only sends reminders once a key has been set', () => {
  expect(readReminderOptions({})).toEqual({ push: undefined, cronSecret: undefined });
  const { privateKey, publicKey } = createPrivateKey();
  const options = readReminderOptions({
    PUSH_PRIVATE_KEY: privateKey,
    CRON_SECRET: 'secret',
    VERCEL_PROJECT_PRODUCTION_URL: 'example.com',
  });
  expect(options.cronSecret).toBe('secret');
  expect(options.push?.publicKey).toBe(publicKey);
});
