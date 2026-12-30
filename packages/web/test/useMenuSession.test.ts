import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useMenuSession } from '#src/useMenuSession.ts';

it('remembers what was shown and what was turned down', () => {
  const { result } = renderHook(() => useMenuSession());
  act(() => {
    result.current.remember(['one', 'two']);
    result.current.reject('one');
    result.current.reject('three');
  });
  expect(result.current).toMatchObject({ shown: ['one', 'two'], rejected: ['one', 'three'] });
});

it('keeps the same list when nothing has changed', () => {
  const { result } = renderHook(() => useMenuSession());
  act(() => {
    result.current.remember(['one']);
  });
  const { shown } = result.current;
  act(() => {
    result.current.remember(['one']);
  });
  expect(result.current.shown).toBe(shown);
});
