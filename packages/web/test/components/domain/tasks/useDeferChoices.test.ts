import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useDeferChoices } from '#src/components/domain/tasks/DeferChoices/useDeferChoices.ts';

it('offers easy days, and only accepts another day after today', () => {
  const defer = vi.fn();
  const { result } = renderHook(() => useDeferChoices('2027-01-04', defer));
  expect(result.current.choices.map(({ until }) => until)).toEqual([
    '2027-01-05',
    '2027-01-11',
    '2027-02-03',
  ]);
  for (const date of ['', '2027-01-04', '2027-01-06']) {
    act(() => {
      result.current.setDate(date);
    });
    act(() => {
      result.current.submit();
    });
  }
  expect(defer.mock.calls).toEqual([['2027-01-06']]);
});
