import { z } from 'zod';

const PUSH_SERVICES = [
  'fcm.googleapis.com',
  'push.services.mozilla.com',
  'push.apple.com',
  'notify.windows.com',
];
const LONGEST_ENDPOINT = 2000;
const LONGEST_KEY = 200;
const LONGEST_DEVICE_NAME = 60;

function isPushService(address: string) {
  const { hostname, port } = new URL(address);
  return (
    port === '' &&
    PUSH_SERVICES.some((service) => hostname === service || hostname.endsWith(`.${service}`))
  );
}

const key = z.string().min(1).max(LONGEST_KEY);

export const newPushDevice = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(LONGEST_DEVICE_NAME),
  endpoint: z
    .url({ protocol: /^https$/, abort: true })
    .max(LONGEST_ENDPOINT)
    .refine(isPushService),
  keys: z.object({ p256dh: key, auth: key }),
});
export type NewPushDevice = z.infer<typeof newPushDevice>;

export const pushDevice = newPushDevice.pick({ id: true, name: true, endpoint: true });
export type PushDevice = z.infer<typeof pushDevice>;

export const pushStatus = z.object({
  publicKey: z.string().nullable(),
  devices: z.array(pushDevice),
});
export type PushStatus = z.infer<typeof pushStatus>;
