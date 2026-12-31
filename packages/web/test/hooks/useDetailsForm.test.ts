import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useDetailsForm } from '#src/hooks/useDetailsForm.ts';

it('explains what is wrong, then saves once it is right', async () => {
  const saving = Promise.withResolvers<undefined>();
  const save = vi.fn(() => saving.promise);
  const { result } = renderHook(() =>
    useDetailsForm({
      start: () => ({ count: '', title: 'Read' }),
      parse: ({ count, title }) => (count === '' ? undefined : { count: Number(count), title }),
      explain: ({ title }) => `How many for ${title}?`,
      save,
    }),
  );
  await act(() => result.current.submit());
  expect(result.current.problem).toBe('How many for Read?');
  expect(save).not.toHaveBeenCalled();

  act(() => {
    result.current.setValue({ count: '3' });
  });
  let submitting: Promise<void> | undefined;
  act(() => {
    submitting = result.current.submit();
  });
  expect(result.current).toMatchObject({ problem: '', isSaving: true });
  await act(async () => {
    saving.resolve(undefined);
    await submitting;
  });
  expect(save).toHaveBeenCalledWith({ count: 3, title: 'Read' });
  expect(result.current.isSaving).toBe(false);
});
