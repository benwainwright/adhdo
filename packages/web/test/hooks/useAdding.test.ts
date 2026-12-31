import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import type { Outcome } from '#src/data/useCommands.ts';
import { useAdding } from '#src/hooks/useAdding.ts';

it('keeps the form open until what was added is saved, or it is left', async () => {
  const add = vi.fn((_details: string): Promise<Outcome> => Promise.resolve('failed'));
  const { result } = renderHook(() => useAdding(add));
  expect(result.current.isAdding).toBe(false);
  act(() => {
    result.current.open();
  });
  await act(() => result.current.save('Read'));
  expect(add).toHaveBeenCalledWith('Read');
  expect(result.current.isAdding).toBe(true);
  add.mockResolvedValue('saved');
  await act(() => result.current.save('Read'));
  expect(result.current.isAdding).toBe(false);
  act(() => {
    result.current.open();
  });
  act(() => {
    result.current.leave();
  });
  expect(result.current.isAdding).toBe(false);
});
