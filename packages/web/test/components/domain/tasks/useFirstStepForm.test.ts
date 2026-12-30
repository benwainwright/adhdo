import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useFirstStepForm } from '#src/components/domain/tasks/FirstStepForm/useFirstStepForm.ts';

const submitTitle = async (title: string) => {
  const save = vi.fn(() => Promise.resolve());
  const { result } = renderHook(() => useFirstStepForm({ save }));
  act(() => {
    result.current.setValue({ title });
  });
  await act(() => result.current.submit());
  return { save, problem: result.current.problem };
};

it('saves one small step', async () => {
  const { save, problem } = await submitTitle(' Find the form ');
  expect(save).toHaveBeenCalledWith('Find the form');
  expect(problem).toBe('');
});

it.each([
  { what: 'an empty step', title: ' ' },
  { what: 'a step that is too long', title: 'a'.repeat(500) },
])('asks again about $what', async ({ title }) => {
  const { save, problem } = await submitTitle(title);
  expect(save).not.toHaveBeenCalled();
  expect(problem).toMatch(/^Write one small step/);
});
