import { expect, it } from 'bun:test';
import { readThisDevice, startPush, stopPush } from '#src/lib/push.ts';
import { ENDPOINT, stubPush, stubUnsupportedBrowser } from '#test/support/stub-push.ts';

it.each([
  { device: { userAgent: 'X11' }, support: 'unsupported' },
  { device: { userAgent: 'Macintosh' }, support: 'unsupported' },
  { device: { userAgent: 'iPhone' }, support: 'install' },
  { device: { userAgent: 'Macintosh', maxTouchPoints: 5 }, support: 'install' },
] as const)('recognises that $device can’t show notifications', async ({ device, support }) => {
  stubUnsupportedBrowser(device);
  expect(await readThisDevice()).toEqual({ support, endpoint: null });
  await stopPush();
});

it('knows whether this device is subscribed or blocked', async () => {
  stubPush();
  expect(await readThisDevice()).toEqual({ support: 'ready', endpoint: null });
  stubPush({ isRegistered: false });
  expect(await readThisDevice()).toEqual({ support: 'ready', endpoint: null });
  stubPush({ endpoint: ENDPOINT });
  expect(await readThisDevice()).toEqual({ support: 'ready', endpoint: ENDPOINT });
  stubPush({ permission: 'denied' });
  expect(await readThisDevice()).toEqual({ support: 'blocked', endpoint: null });
});

it('subscribes afresh with the current key', async () => {
  const { pushManager } = stubPush({ endpoint: 'https://fcm.googleapis.com/old' });
  expect(await startPush('public')).toEqual({
    id: expect.any(String) as string,
    name: 'Mac',
    endpoint: ENDPOINT,
    keys: { p256dh: 'key', auth: 'auth' },
  });
  expect(pushManager.subscribe).toHaveBeenCalledWith({
    userVisibleOnly: true,
    applicationServerKey: 'public',
  });
  await stopPush();
  expect(await readThisDevice()).toHaveProperty('endpoint', null);
});

it('names a device it doesn’t recognise', async () => {
  stubPush({ userAgent: 'X11' });
  expect(await startPush('public')).toHaveProperty('name', 'Another device');
});

it.each([{ answer: 'denied' }, { answer: 'default' }, { isRegistered: false }] as const)(
  'doesn’t subscribe with $answer $isRegistered',
  async (options) => {
    const { pushManager } = stubPush(options);
    await expect(startPush('public')).rejects.toThrow('can’t be shown');
    expect(pushManager.subscribe).not.toHaveBeenCalled();
  },
);

it('carries on when the browser won’t unsubscribe', async () => {
  const { pushManager } = stubPush({ endpoint: ENDPOINT });
  pushManager.getSubscription.mockRejectedValueOnce(new Error('Broken'));
  await stopPush();
  expect(await readThisDevice()).toHaveProperty('endpoint', ENDPOINT);
});
