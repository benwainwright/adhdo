import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useAccessKeys } from '#src/data/settings/useAccessKeys.ts';
import { CLAUDE_KEY, PHONE_KEY } from '#stories/sample-keys.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

const renderKeys = async () => {
  const api = stubApi({ 'GET /api/access-keys': [{ keys: [PHONE_KEY, CLAUDE_KEY] }] });
  const { result } = renderHook(useAccessKeys, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: [PHONE_KEY, CLAUDE_KEY] });
  });
  return { api, result };
};

it('shows a new key until it has been kept', async () => {
  const { api, result } = await renderKeys();
  const details = { name: 'My phone', access: 'capture' as const };
  await act(() => result.current.create(details));
  expect(result.current.created).toBeUndefined();
  api.answer('POST /api/access-keys', [{ error: 'That ID is taken' }, 409]);
  await act(() => result.current.create(details));
  expect(result.current.created).toBeUndefined();
  api.answer('POST /api/access-keys', [{ secret: 'shh' }, 201]);
  await act(() => result.current.create(details));
  expect(result.current.created).toEqual({ secret: 'shh', access: 'capture' });
  const [first, second, third] = readSent(api, 'POST');
  expect(first).toMatchObject(details);
  expect([second, third]).toEqual([first, first]);
  act(() => {
    result.current.close();
  });
  expect(result.current.created).toBeUndefined();
});

it('copies a key, or says to do it by hand', async () => {
  const writeText = vi.fn(() => Promise.resolve());
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const { result } = await renderKeys();
  act(() => {
    result.current.copy('shh');
  });
  await waitFor(() => {
    expect(result.current.notice.text).toBe('Copied.');
  });
  expect(writeText).toHaveBeenCalledWith('shh');
  writeText.mockRejectedValue(new Error('blocked'));
  act(() => {
    result.current.copy('shh');
  });
  await waitFor(() => {
    expect(result.current.notice.text).toMatch(/^Couldn’t copy it/);
  });
});

it('removes a key straight away', async () => {
  const { api, result } = await renderKeys();
  api.answer(`DELETE /api/access-keys/${PHONE_KEY.id}`, [{ saved: true }]);
  api.answer('GET /api/access-keys', [{ keys: [CLAUDE_KEY] }]);
  act(() => {
    result.current.remove(PHONE_KEY);
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: [CLAUDE_KEY] });
    expect(result.current.notice.text).toBe('Removed the key for My phone. It no longer works.');
  });
  act(() => {
    result.current.retry();
  });
});
