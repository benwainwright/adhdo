import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'bun:test';

const SCRIPT = pathToFileURL(path.resolve(import.meta.dirname, '..', 'public', 'sw.js')).href;

async function serviceWorker(navigator: object) {
  type Listener = (event: unknown) => void;
  const listeners = new Map<string, Listener>();
  const showNotification = vi.fn(() => Promise.resolve());
  vi.stubGlobal('navigator', navigator);
  vi.stubGlobal('registration', { showNotification });
  vi.stubGlobal('addEventListener', (type: string, listener: Listener) =>
    listeners.set(type, listener),
  );
  vi.resetModules();
  await import(SCRIPT);
  const dispatch = async (type: string, event: object) => {
    const work: Promise<unknown>[] = [];
    listeners.get(type)?.({
      ...event,
      waitUntil: (promise: Promise<unknown>) => {
        work.push(promise);
      },
    });
    await Promise.all(work);
  };
  const push = (message: object) => dispatch('push', { data: { json: () => message } });
  const click = (data: object | null, action = '') =>
    dispatch('notificationclick', { action, notification: { data, close: vi.fn() } });
  return { push, click, showNotification };
}

async function workerWith(options: { ok: boolean; windows?: object[] }) {
  const openWindow = vi.fn(() => Promise.resolve());
  const matchAll = () => Promise.resolve(options.windows ?? []);
  const fetch = vi.fn(() => Promise.resolve(Response.json({}, { status: options.ok ? 200 : 500 })));
  vi.stubGlobal('clients', { openWindow, matchAll });
  vi.stubGlobal('fetch', fetch);
  const worker = await serviceWorker({});
  return { ...worker, fetch, openWindow };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('a push arriving with the app closed', () => {
  it('shows the notification and sets the number on the app’s icon', async () => {
    const setAppBadge = vi.fn(() => Promise.resolve());
    const { push, showNotification } = await serviceWorker({ setAppBadge });
    await push({ card: 'bills', title: 'A bill might bounce', body: 'Rent', url: '/', badge: 3 });
    expect(setAppBadge).toHaveBeenCalledExactlyOnceWith(3);
    expect(showNotification).toHaveBeenCalledWith(
      'A bill might bounce',
      expect.objectContaining({ body: 'Rent', tag: 'bills', actions: [] }),
    );
  });

  it('leaves the number alone when the push has none', async () => {
    const setAppBadge = vi.fn(() => Promise.resolve());
    const { push, showNotification } = await serviceWorker({ setAppBadge });
    await push({ title: 'Update ready', badge: null });
    expect(setAppBadge).not.toHaveBeenCalled();
    expect(showNotification).toHaveBeenCalledOnce();
  });

  it.each([
    ['has no badges', {}],
    ['refuses one', { setAppBadge: () => Promise.reject(new Error('Not allowed')) }],
  ])('still notifies where the browser %s', async (_why, navigator) => {
    const { push, showNotification } = await serviceWorker(navigator);
    await push({ title: 'A bill might bounce', badge: 1 });
    expect(showNotification).toHaveBeenCalledOnce();
  });

  it('offers to come back to a reminder later', async () => {
    const { push, showNotification } = await serviceWorker({});
    const message = { id: '1', title: 'Got a little energy?', url: '/' };
    await push(message);
    expect(showNotification).toHaveBeenCalledWith(
      'Got a little energy?',
      expect.objectContaining({
        actions: [{ action: 'snooze', title: 'In an hour' }],
        data: message,
      }),
    );
  });
});

describe('answering a reminder', () => {
  const MESSAGE = { id: '1', url: '/week' };

  it('opens the page it is about', async () => {
    const { click, fetch, openWindow } = await workerWith({ ok: true });
    await click(MESSAGE);
    expect(fetch).toHaveBeenCalledWith('/api/notifications/1/opened', { method: 'POST' });
    expect(openWindow).toHaveBeenCalledWith(`${location.origin}/week`);
  });

  it('uses the app if it is already open', async () => {
    const open = {
      url: `${location.origin}/tasks`,
      focus: vi.fn(() => Promise.resolve()),
      navigate: vi.fn(() => Promise.resolve()),
    };
    const { click, fetch, openWindow } = await workerWith({ ok: true, windows: [open] });
    await click(null);
    expect(fetch).not.toHaveBeenCalled();
    expect(open.navigate).toHaveBeenCalledWith(`${location.origin}/`);
    expect(openWindow).not.toHaveBeenCalled();
  });

  it('snoozes without opening anything', async () => {
    const { click, fetch, openWindow } = await workerWith({ ok: true });
    await click(MESSAGE, 'snooze');
    expect(fetch).toHaveBeenCalledExactlyOnceWith('/api/notifications/1/snooze', {
      method: 'POST',
    });
    expect(openWindow).not.toHaveBeenCalled();
  });

  it('opens the app if it couldn’t be snoozed, so it isn’t lost', async () => {
    const { click, openWindow } = await workerWith({ ok: false });
    await click(MESSAGE, 'snooze');
    expect(openWindow).toHaveBeenCalledWith(`${location.origin}/week`);
  });
});
