import { renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { usePrivateCache } from '#src/app/usePrivateCache.ts';

it('keeps one cache while mounted and starts empty the next time', () => {
  const first = renderHook(usePrivateCache);
  const cache = first.result.current;
  cache.setQueryData(['inbox'], 'private');
  first.rerender();
  expect(first.result.current).toBe(cache);
  first.unmount();
  const second = renderHook(usePrivateCache);
  expect(second.result.current.getQueryData(['inbox'])).toBeUndefined();
});
