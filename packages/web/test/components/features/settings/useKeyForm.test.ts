import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useKeyForm } from '#src/components/features/settings/AccessKeys/useKeyForm.ts';

it('starts again once a key is created', async () => {
  const create = vi.fn(() => Promise.resolve());
  const { result } = renderHook(() => useKeyForm(create));
  act(() => {
    result.current.setValue({ name: 'My phone' });
  });
  await act(() => result.current.submit());
  expect(create).toHaveBeenCalledWith({ name: 'My phone', access: 'capture' });
  expect(result.current.values).toEqual({ name: '', access: 'capture' });
});

it('refuses access it doesn’t know', async () => {
  const create = vi.fn(() => Promise.resolve());
  const { result } = renderHook(() => useKeyForm(create));
  act(() => {
    result.current.setValue({ name: 'My phone', access: 'everything' });
  });
  await act(() => result.current.submit());
  expect(create).not.toHaveBeenCalled();
  expect(result.current.problem).not.toBe('');
});
