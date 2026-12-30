import { vi } from 'bun:test';

interface BrowserOptions {
  readonly userAgent?: string;
  readonly maxTouchPoints?: number;
  readonly permission?: NotificationPermission;
  readonly answer?: NotificationPermission;
  readonly isRegistered?: boolean;
  readonly endpoint?: string | undefined;
}

export const ENDPOINT = 'https://fcm.googleapis.com/fake';

export function stubUnsupportedBrowser({ userAgent = 'X11', maxTouchPoints = 0 } = {}) {
  vi.stubGlobal('navigator', { userAgent, maxTouchPoints });
}

export function stubPush({
  userAgent = 'Macintosh',
  maxTouchPoints = 0,
  permission = 'default',
  answer = 'granted',
  isRegistered = true,
  endpoint,
}: BrowserOptions = {}) {
  const createSubscription = (at: string) => ({
    endpoint: at,
    toJSON: () => ({ endpoint: at, expirationTime: null, keys: { p256dh: 'key', auth: 'auth' } }),
    unsubscribe: vi.fn(() => {
      browser.subscription = undefined;
      return Promise.resolve(true);
    }),
  });
  const browser: { subscription: ReturnType<typeof createSubscription> | undefined } = {
    subscription: endpoint === undefined ? undefined : createSubscription(endpoint),
  };
  const pushManager = {
    getSubscription: vi.fn(() => Promise.resolve(browser.subscription ?? null)),
    subscribe: vi.fn(() => {
      browser.subscription = createSubscription(ENDPOINT);
      return Promise.resolve(browser.subscription);
    }),
  };
  const registration = { pushManager };
  const serviceWorker = {
    ready: Promise.resolve(registration),
    getRegistration: () => Promise.resolve(isRegistered ? registration : undefined),
  };
  vi.stubGlobal('navigator', { userAgent, maxTouchPoints, serviceWorker });
  vi.stubGlobal('PushManager', vi.fn());
  vi.stubGlobal('Notification', { permission, requestPermission: () => Promise.resolve(answer) });
  return { browser, pushManager };
}
