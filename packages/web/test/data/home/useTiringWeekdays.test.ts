import { renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useTiringWeekdays } from '#src/data/home/useTiringWeekdays.ts';
import { MEDIUM } from '#stories/sample-today.ts';
import { stubApi } from '#test/support/stub-api.ts';

const WEDNESDAYS = ['2027-01-20', '2027-01-13', '2027-01-06'];

it.each([
  {
    what: 'learns which days are tiring',
    answers: WEDNESDAYS.map((on) => ({ ...MEDIUM, id: crypto.randomUUID(), energy: 'low', on })),
    weekdays: ['wednesday' as const],
  },
  { what: 'assumes nothing when it can’t find out', answers: undefined, weekdays: [] },
])('$what', async ({ answers, weekdays }) => {
  stubApi(answers ? { 'GET /api/check-ins/recent': [{ checkIns: answers }] } : {});
  const { result } = renderHook(useTiringWeekdays, { wrapper: PrivateCache });
  expect(result.current.isPending).toBe(true);
  await waitFor(() => {
    expect(result.current).toEqual({ isPending: false, weekdays });
  });
});
