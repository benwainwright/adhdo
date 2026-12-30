import { act, renderHook, waitFor } from '@testing-library/react';
import type { WeeklyPlan } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/PrivateCache.tsx';
import { usePlan } from '#src/usePlan.ts';
import { useWeekActions } from '#src/useWeekActions.ts';
import { PLAN } from '#stories/sample-week.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';

const useBoth = () => ({ plan: usePlan(), ...useWeekActions() });

it.each<{ what: string; plan: WeeklyPlan; notice: RegExp }>([
  { what: 'a plan', plan: PLAN, notice: /^That’s your week/ },
  { what: 'an empty week', plan: { ...PLAN, objectives: [] }, notice: /^An empty week/ },
])('saves $what', async ({ plan, notice }) => {
  const api = stubApi({
    'GET /api/plans/latest': [{ plan: null }],
    'PUT /api/plans/2027-01-04': [plan],
  });
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.plan.state).toEqual({ kind: 'ready', data: null });
  });
  api.answer('GET /api/plans/latest', [{ plan }]);
  await act(() => result.current.savePlan(plan));
  expect(result.current.notice.text).toMatch(notice);
  const { week: _week, ...details } = plan;
  expect(readSent(api, 'PUT')).toEqual([details]);
  await waitFor(() => {
    expect(result.current.plan.state).toEqual({ kind: 'ready', data: plan });
  });
});
