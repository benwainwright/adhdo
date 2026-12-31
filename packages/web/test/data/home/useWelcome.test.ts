import { act, renderHook, waitFor } from '@testing-library/react';
import { preferences } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useWelcome } from '#src/data/home/useWelcome.ts';
import { useCommands } from '#src/data/useCommands.ts';
import { CLOCK } from '#stories/sample-data.ts';
import { stubApi } from '#test/support/stub-api.ts';

const useBoth = () => ({ welcome: useWelcome(CLOCK), ...useCommands() });

const renderWelcome = async (activity: object, daysAway = 7) => {
  const api = stubApi({
    'GET /api/engagement': [activity],
    'GET /api/preferences': [preferences.parse({ daysAway })],
  });
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  expect(result.current.welcome).toMatchObject({ isPending: true, isWelcoming: false });
  await waitFor(() => {
    expect(result.current.welcome.isPending).toBe(false);
  });
  return { api, result };
};

it.each([
  { what: 'was here yesterday', body: { lastActiveAt: '2027-01-03T12:00:00.000Z' } },
  { what: 'is new', body: { lastActiveAt: null } },
  { what: 'can’t be recognised', body: {} },
])('says nothing to someone who $what', async ({ body }) => {
  const { result } = await renderWelcome(body);
  expect(result.current.welcome.isWelcoming).toBe(false);
});

it.each([
  { daysAway: 5, isWelcoming: true },
  { daysAway: 14, isWelcoming: false },
])('waits the $daysAway days someone chose', async ({ daysAway, isWelcoming }) => {
  const { result } = await renderWelcome({ lastActiveAt: '2026-12-28T12:00:00.000Z' }, daysAway);
  expect(result.current.welcome.isWelcoming).toBe(isWelcoming);
});

it('keeps welcoming someone back after they start doing things, until they close it', async () => {
  const { api, result } = await renderWelcome({ lastActiveAt: '2026-12-01T12:00:00.000Z' });
  expect(result.current.welcome.isWelcoming).toBe(true);
  api.answer('GET /api/engagement', [{ lastActiveAt: '2027-01-04T12:00:00.000Z' }]);
  await act(() => result.current.run({ send: () => Promise.resolve({ ok: true }), done: '' }));
  await waitFor(() => {
    expect(api.fetch).toHaveBeenCalledTimes(4);
  });
  expect(result.current.welcome.isWelcoming).toBe(true);
  act(() => {
    result.current.welcome.close();
  });
  expect(result.current.welcome.isWelcoming).toBe(false);
});
