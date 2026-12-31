import { act, renderHook, waitFor } from '@testing-library/react';
import { preferences, USUAL_PREFERENCES } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { usePreferences } from '#src/data/settings/usePreferences.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('never mistakes a failure for someone’s choices, and recovers', async () => {
  const api = stubApi({ 'GET /api/preferences': [{ error: 'Broken' }, 500] });
  const { result } = renderHook(usePreferences, { wrapper: PrivateCache });
  expect(result.current.isPending).toBe(true);
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  expect(result.current.choices).toEqual(USUAL_PREFERENCES);
  const choices = preferences.parse({ activeProjects: 2 });
  api.answer('GET /api/preferences', [choices]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: choices });
  });
  expect(result.current.choices).toEqual(choices);
});
