import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useShortList } from '#src/components/core/ShortList/useShortList.ts';

it('shows a few until asked for the rest', () => {
  const { result } = renderHook(() => useShortList(['a', 'b', 'c'], 2));
  expect(result.current).toMatchObject({ shown: ['a', 'b'], hiddenCount: 1 });
  act(() => {
    result.current.showAll();
  });
  expect(result.current).toMatchObject({ shown: ['a', 'b', 'c'], hiddenCount: 0 });
});
