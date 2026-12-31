import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useClock } from '#src/hooks/useClock.ts';

it('reads the time again when someone comes back to the page', () => {
  const visibility = vi.spyOn(document, 'visibilityState', 'get');
  const { result, unmount } = renderHook(useClock);
  const first = result.current;
  expect(first.timeZone).toBe('Europe/London');
  visibility.mockReturnValue('hidden');
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(result.current).toBe(first);
  visibility.mockReturnValue('visible');
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(result.current).not.toBe(first);
  unmount();
  visibility.mockRestore();
});
