import { act, renderHook } from '@testing-library/react';
import { USUAL_PREFERENCES } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { usePreferenceActions } from '#src/data/settings/usePreferenceActions.ts';
import { CLOCK } from '#stories/sample-data.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('says so when a preference couldn’t be saved', async () => {
  stubApi({});
  const { result } = renderHook(() => usePreferenceActions(USUAL_PREFERENCES, CLOCK), {
    wrapper: PrivateCache,
  });
  await act(() => result.current.save({ activeProjects: 2 }));
  expect(result.current.notice.text).toMatch(/^Couldn’t save that/);
});
