import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import { useNotice } from '#src/components/core/Notice/useNotice.ts';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const renderNotice = (first: { text: string; canUndo: boolean }) =>
  renderHook((notice) => useNotice(notice), { initialProps: first });

const wait = (seconds: number) => {
  act(() => {
    vi.advanceTimersByTime(seconds * 1000);
  });
};

it('goes away after a while', () => {
  const { result } = renderNotice({ text: 'Saved.', canUndo: false });
  wait(7);
  expect(result.current.isShown).toBe(true);
  wait(2);
  expect(result.current.isShown).toBe(false);
});

it('leaves longer to undo something', () => {
  const { result } = renderNotice({ text: 'Discarded.', canUndo: true });
  wait(19);
  expect(result.current.isShown).toBe(true);
  wait(2);
  expect(result.current.isShown).toBe(false);
});

it('can be closed, and shows the next one', () => {
  const { result, rerender } = renderNotice({ text: 'Saved.', canUndo: false });
  act(() => {
    result.current.leave();
  });
  expect(result.current.isShown).toBe(false);
  rerender({ text: '', canUndo: false });
  expect(result.current.isShown).toBe(false);
  rerender({ text: 'Saved.', canUndo: false });
  expect(result.current.isShown).toBe(true);
});
