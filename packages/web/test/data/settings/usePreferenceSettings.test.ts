import { act, renderHook, waitFor } from '@testing-library/react';
import { addDays, DEFAULT_TIME_ZONE, findLocalDate, preferences } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { usePreferenceSettings } from '#src/data/settings/usePreferenceSettings.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';

const CHOICES = preferences.parse({ activeProjects: 2 });
const PATH = 'PUT /api/preferences';

const renderSettings = async (choices = CHOICES) => {
  const api = stubApi({ 'GET /api/preferences': [choices], [PATH]: [choices] });
  const { result } = renderHook(usePreferenceSettings, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.preferences.kind).toBe('ready');
  });
  const readSettings = () => {
    const { preferences: settings } = result.current;
    if (settings.kind !== 'ready') {
      throw new Error('Not loaded');
    }
    return settings.data;
  };
  return { api, readSettings };
};

it('saves preferences without ending a break', async () => {
  const { api, readSettings } = await renderSettings({ ...CHOICES, pausedUntil: '2027-01-11' });
  const { form } = readSettings();
  expect(form.start).not.toHaveProperty('pausedUntil');
  await act(() => form.save({ ...form.start, activeProjects: 5 }));
  expect(readSent(api, 'PUT')).toEqual([
    { ...CHOICES, activeProjects: 5, pausedUntil: '2027-01-11' },
  ]);
  expect(readSettings().form.notice.text).toBe('Saved.');
  expect(readSettings().rest.notice.text).toBe('');
});

it('takes a week’s break and ends it', async () => {
  const { api, readSettings } = await renderSettings();
  const until = addDays(findLocalDate(new Date(), DEFAULT_TIME_ZONE), 7);
  act(() => {
    readSettings().rest.takeBreak();
  });
  await waitFor(() => {
    expect(readSettings().rest.notice.text).toMatch(/^No check-ins until/);
  });
  act(() => {
    readSettings().rest.endBreak();
  });
  await waitFor(() => {
    expect(readSettings().rest.notice.text).toBe('Reminders can come through again.');
  });
  expect(readSent(api, 'PUT')).toEqual([
    { ...CHOICES, pausedUntil: until },
    { ...CHOICES, pausedUntil: null },
  ]);
});
