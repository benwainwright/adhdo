import { expect, it } from 'bun:test';
import { newPushDevice } from '#src/index.ts';

const DEVICE = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  name: 'iPhone',
  keys: { p256dh: 'key', auth: 'auth' },
};

const insecure = new URL('https://web.push.apple.com/abc');
insecure.protocol = 'http:';

it.each([
  { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', isAllowed: true },
  { endpoint: 'https://web.push.apple.com/abc', isAllowed: true },
  { endpoint: 'https://updates.push.services.mozilla.com/wpush/v2/abc', isAllowed: true },
  { endpoint: insecure.href, isAllowed: false },
  { endpoint: 'https://web.push.apple.com:8443/abc', isAllowed: false },
  { endpoint: 'https://push.apple.com.example.com/abc', isAllowed: false },
  { endpoint: 'https://169.254.169.254/latest', isAllowed: false },
  { endpoint: 'nonsense', isAllowed: false },
])('only lets reminders go to a browser’s push service: $endpoint', ({ endpoint, isAllowed }) => {
  expect(newPushDevice.safeParse({ ...DEVICE, endpoint }).success).toBe(isAllowed);
});
