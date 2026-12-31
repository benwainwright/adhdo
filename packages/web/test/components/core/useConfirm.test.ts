import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useConfirm } from '#src/components/core/ConfirmButton/useConfirm.ts';

const renderAsking = () => {
  const onConfirm = vi.fn();
  const { result } = renderHook(() => useConfirm(onConfirm));
  expect(result.current.isAsking).toBe(false);
  act(() => {
    result.current.open();
  });
  expect(result.current.isAsking).toBe(true);
  return { onConfirm, result };
};

it('goes ahead only once it is confirmed', () => {
  const { onConfirm, result } = renderAsking();
  expect(onConfirm).not.toHaveBeenCalled();
  act(() => {
    result.current.finish();
  });
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(result.current.isAsking).toBe(false);
});

it('does nothing when it is cancelled', () => {
  const { onConfirm, result } = renderAsking();
  act(() => {
    result.current.leave();
  });
  expect(onConfirm).not.toHaveBeenCalled();
  expect(result.current.isAsking).toBe(false);
});
