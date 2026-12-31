import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useDeviceReminders } from '#src/data/settings/useDeviceReminders.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';
import { ENDPOINT, stubPush, stubUnsupportedBrowser } from '#test/support/stub-push.ts';

const HERE = { id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e', name: 'Mac', endpoint: ENDPOINT };
const PHONE = {
  id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  name: 'iPhone',
  endpoint: 'https://web.push.apple.com/phone',
};

const renderDevice = async (status: { publicKey?: string | null; devices?: object[] } = {}) => {
  const api = stubApi({ 'GET /api/push': [{ publicKey: 'public', devices: [], ...status }] });
  const { result } = renderHook(useDeviceReminders, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.state.kind).toBe('ready');
  });
  return { api, result };
};

it('turns reminders on for this device', async () => {
  stubPush();
  const { api, result } = await renderDevice({ devices: [PHONE] });
  const off = { here: { kind: 'off', publicKey: 'public' }, others: [PHONE] } as const;
  expect(result.current.state).toMatchObject({ data: off });
  api.answer('POST /api/push/devices', [{}, 201]);
  api.answer('GET /api/push', [{ publicKey: 'public', devices: [HERE, PHONE] }]);
  act(() => {
    result.current.turnOn('public');
  });
  const on = { here: { kind: 'on', device: HERE }, others: [PHONE] } as const;
  await waitFor(() => {
    expect(result.current.state).toMatchObject({ data: on });
  });
  expect(result.current.notice.text).toBe('Reminders are on for this device.');
  expect(readSent(api, 'POST')).toEqual([
    {
      id: expect.any(String) as string,
      name: 'Mac',
      endpoint: ENDPOINT,
      keys: { p256dh: 'key', auth: 'auth' },
    },
  ]);
});

it('explains why reminders couldn’t be turned on', async () => {
  stubPush({ answer: 'denied' });
  const { result } = await renderDevice();
  act(() => {
    result.current.turnOn('public');
  });
  await waitFor(() => {
    expect(result.current.notice.text).toMatch(/^Couldn’t turn reminders on/);
  });
});

it('turns reminders off here, and unsubscribes the browser', async () => {
  const { browser } = stubPush({ endpoint: ENDPOINT });
  const { api, result } = await renderDevice({ devices: [HERE] });
  api.answer(`DELETE /api/push/devices/${HERE.id}`, [{}]);
  act(() => {
    result.current.turnOff(HERE);
  });
  await waitFor(() => {
    expect(result.current.notice.text).toBe('Reminders are off for this device.');
  });
  expect(browser.subscription).toBeUndefined();
});

it('removes another device without touching this one', async () => {
  const { browser } = stubPush({ endpoint: ENDPOINT });
  const { api, result } = await renderDevice({ devices: [HERE, PHONE] });
  api.answer(`DELETE /api/push/devices/${PHONE.id}`, [{}]);
  act(() => {
    result.current.remove(PHONE);
  });
  await waitFor(() => {
    expect(result.current.notice.text).toBe('Reminders are off for iPhone.');
  });
  expect(browser.subscription?.endpoint).toBe(ENDPOINT);
});

it.each([
  { status: 200, notice: /^Sent/ },
  { status: 503, notice: /^Couldn’t send one/ },
])('says how sending a test went after a $status', async ({ status, notice }) => {
  stubPush({ endpoint: ENDPOINT });
  const { api, result } = await renderDevice({ devices: [HERE] });
  api.answer('POST /api/push/test', [{}, status]);
  act(() => {
    result.current.sendTest();
  });
  await waitFor(() => {
    expect(result.current.notice.text).toMatch(notice);
  });
});

it('says when the server or the browser can’t do it', async () => {
  stubUnsupportedBrowser();
  const unavailable = await renderDevice({ publicKey: null });
  expect(unavailable.result.current.state).toMatchObject({
    data: { here: { kind: 'unavailable' } },
  });
  const unsupported = await renderDevice();
  expect(unsupported.result.current.state).toMatchObject({
    data: { here: { kind: 'unsupported' } },
  });
});

it('recovers when the devices couldn’t be loaded', async () => {
  stubPush();
  const api = stubApi({});
  const { result } = renderHook(useDeviceReminders, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/push', [{ publicKey: 'public', devices: [] }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state.kind).toBe('ready');
  });
});
