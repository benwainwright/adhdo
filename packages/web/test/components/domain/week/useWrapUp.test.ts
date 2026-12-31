import { act, renderHook } from '@testing-library/react';
import { findWeekCheck, type WeekCheck } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useWrapUp } from '#src/components/domain/week/WeekCheckIn/useWrapUp.ts';
import { PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { FRIDAY, PLAN, WEEK } from '#stories/sample-week.ts';

const record = { ...WEEK, plan: PLAN };
const check = findWeekCheck(record, '2027-01-08') as WeekCheck;

const renderWrapUp = () => {
  const update = vi.fn(() => Promise.resolve('saved' as const));
  const options = { check, record, clock: FRIDAY, update };
  return { update, ...renderHook(() => useWrapUp(options)) };
};

it('lets go of everything unless told otherwise', () => {
  const { update, result } = renderWrapUp();
  result.current.finish();
  expect(update).toHaveBeenCalledWith(
    { ...PLAN, checkedOn: '2027-01-08', carried: [] },
    { previous: PLAN, done: 'That’s the week. Nothing follows you out of it.' },
  );
});

it('remembers what was chosen, and what was unchosen again', () => {
  const { update, result } = renderWrapUp();
  act(() => {
    result.current.makeChoose(SHELVES.id)(true);
    result.current.makeChoose(PASSPORT.id)(true);
  });
  act(() => {
    result.current.makeChoose(SHELVES.id)(false);
  });
  expect(result.current.isChosen(SHELVES.id)).toBe(false);
  expect(result.current.isChosen(PASSPORT.id)).toBe(true);
  result.current.finish();
  expect(update).toHaveBeenCalledWith(
    expect.objectContaining({ carried: [PASSPORT.id] }),
    expect.anything(),
  );
});
