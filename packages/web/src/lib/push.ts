import { newPushDevice, type NewPushDevice } from '@starter/core';

export type PushSupport = 'ready' | 'blocked' | 'install' | 'unsupported';

export interface ThisDevice {
  readonly support: PushSupport;
  readonly endpoint: string | null;
}

const DEVICE_NAMES = ['iPhone', 'iPad', 'Android', 'Mac', 'Windows'];

const describeDevice = () =>
  DEVICE_NAMES.find((name) => navigator.userAgent.includes(name)) ?? 'Another device';

const isApplePhoneOrTablet = () =>
  /iPhone|iPad/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1);

function readSupport(): PushSupport {
  const canPush =
    'serviceWorker' in navigator && 'PushManager' in globalThis && 'Notification' in globalThis;
  if (!canPush) {
    return isApplePhoneOrTablet() ? 'install' : 'unsupported';
  }
  return Notification.permission === 'denied' ? 'blocked' : 'ready';
}

async function findSubscription() {
  const registration = await navigator.serviceWorker.getRegistration();
  return registration?.pushManager.getSubscription();
}

export async function readThisDevice(): Promise<ThisDevice> {
  const support = readSupport();
  const subscription = support === 'ready' ? await findSubscription() : null;
  return { support, endpoint: subscription?.endpoint ?? null };
}

export async function stopPush() {
  if (readSupport() !== 'ready') {
    return;
  }
  try {
    const subscription = await findSubscription();
    await subscription?.unsubscribe();
  } catch {
    return;
  }
}

export async function startPush(publicKey: string): Promise<NewPushDevice> {
  const permission = await Notification.requestPermission();
  const registration = await navigator.serviceWorker.getRegistration();
  if (permission !== 'granted' || !registration) {
    throw new Error('Notifications can’t be shown');
  }
  await stopPush();
  const { pushManager } = await navigator.serviceWorker.ready;
  const subscription = await pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: publicKey,
  });
  return newPushDevice.parse({
    ...subscription.toJSON(),
    id: crypto.randomUUID(),
    name: describeDevice(),
  });
}
