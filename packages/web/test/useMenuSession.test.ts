import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useMenuSession } from '#src/useMenuSession.ts';

const LOW = { energy: 'low', minutes: null } as const;
const HIGH = { energy: 'high', minutes: null } as const;

it('remembers what was shown and what was turned down', () => {
  const { result } = renderHook(() => useMenuSession());
  act(() => {
    result.current.remember(LOW, ['one', 'two']);
    result.current.reject('one');
    result.current.reject('three');
  });
  expect(result.current.findShown(LOW)).toEqual(['one', 'two']);
  expect(result.current.rejected).toEqual(['one', 'three']);
});

it('starts a new list for a different answer, still without what was turned down', () => {
  const { result } = renderHook(() => useMenuSession());
  act(() => {
    result.current.remember(LOW, ['one']);
    result.current.reject('two');
  });
  expect(result.current.findShown(HIGH)).toEqual([]);
  expect(result.current.findShown({ ...LOW, minutes: 15 })).toEqual([]);
  expect(result.current.rejected).toEqual(['two']);
});

it('keeps the same list when nothing has changed', () => {
  const { result } = renderHook(() => useMenuSession());
  act(() => {
    result.current.remember(LOW, ['one']);
  });
  const shown = result.current.findShown(LOW);
  act(() => {
    result.current.remember(LOW, ['one']);
  });
  expect(result.current.findShown(LOW)).toBe(shown);
});
