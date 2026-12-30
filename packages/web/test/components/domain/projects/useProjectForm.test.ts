import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useProjectForm } from '#src/components/domain/projects/ProjectForm/useProjectForm.ts';
import { SHELVES } from '#stories/sample-data.ts';

it('needs only a title', async () => {
  const save = vi.fn(() => Promise.resolve());
  const { result } = renderHook(() => useProjectForm({ start: {}, save }));
  await act(() => result.current.submit());
  expect(result.current.problem).toBe('Give it a title.');
  act(() => {
    result.current.setValue({ title: ' Build shelves ' });
  });
  await act(() => result.current.submit());
  expect(save).toHaveBeenCalledWith({ title: 'Build shelves', outcome: '', importance: 'normal' });
});

it('starts with what is already known', () => {
  const save = vi.fn(() => Promise.resolve());
  const { result } = renderHook(() => useProjectForm({ start: SHELVES, save }));
  expect(result.current.values).toEqual({
    title: 'Build shelves',
    outcome: 'Books off the floor',
    importance: 'normal',
  });
});
