import { act, renderHook, waitFor } from '@testing-library/react';
import type { WeeklyPlan } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { usePlan } from '#src/data/week/usePlan.ts';
import { useWeekActions } from '#src/data/week/useWeekActions.ts';
import { LOFT, NOVEL } from '#stories/sample-data.ts';
import { PLAN } from '#stories/sample-week.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';

const useBoth = () => ({ plan: usePlan(), ...useWeekActions() });

it('says what happened to a stuck task or project in one place', async () => {
  stubApi({
    'GET /api/plans/latest': [{ plan: null }],
    [`POST /api/tasks/${LOFT.id}/changes`]: [LOFT],
    [`POST /api/projects/${NOVEL.id}/changes`]: [NOVEL],
  });
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await act(() => result.current.actions.tasks.update(LOFT, { kind: 'archive' }));
  expect(result.current.notice.text).toMatch(/^Deleted/);
  await act(() => result.current.actions.projects.update(NOVEL, { kind: 'pause' }));
  expect(result.current.notice.text).toMatch(/^Paused/);
});

it('changes the plan after a check-in, and puts it back', async () => {
  const smaller = { ...PLAN, objectives: [], checkedOn: '2027-01-06' };
  const api = stubApi({
    'GET /api/plans/latest': [{ plan: PLAN }],
    'PUT /api/plans/2027-01-04': [smaller],
  });
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await act(() =>
    result.current.actions.plans.update(smaller, { previous: PLAN, done: 'Smaller now.' }),
  );
  expect(result.current.notice.text).toBe('Smaller now.');
  act(() => {
    result.current.notice.undo?.();
  });
  await waitFor(() => {
    expect(result.current.notice.text).toBe('Back to how it was.');
  });
  const { week: _week, ...details } = PLAN;
  expect(readSent(api, 'PUT')).toEqual([
    { ...details, objectives: [], checkedOn: '2027-01-06' },
    details,
  ]);
});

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
  await act(() => result.current.actions.plans.save(plan));
  expect(result.current.notice.text).toMatch(notice);
  const { week: _week, ...details } = plan;
  expect(readSent(api, 'PUT')).toEqual([details]);
  await waitFor(() => {
    expect(result.current.plan.state).toEqual({ kind: 'ready', data: plan });
  });
});
