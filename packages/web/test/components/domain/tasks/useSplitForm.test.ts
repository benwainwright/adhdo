import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useSplitForm } from '#src/components/domain/tasks/SplitForm/useSplitForm.ts';

const submitText = async (text: string) => {
  const save = vi.fn(() => Promise.resolve());
  const { result } = renderHook(() => useSplitForm({ save }));
  act(() => {
    result.current.setValue({ text });
  });
  await act(() => result.current.submit());
  return { save, problem: result.current.problem };
};

it('saves one step for each line, ignoring blank ones', async () => {
  const { save, problem } = await submitText(' Find the form \n\nPrint it\n');
  expect(save).toHaveBeenCalledWith(['Find the form', 'Print it']);
  expect(problem).toBe('');
});

it.each([
  { what: 'nothing', text: ' \n ', problem: 'Write at least one small step.' },
  { what: 'too many steps', text: 'Step\n'.repeat(11), problem: /^Keep it to 10 short steps/ },
  { what: 'a step that is too long', text: 'a'.repeat(500), problem: /^Keep it to 10 short/ },
])('explains what to change about $what', async ({ text, problem }) => {
  const outcome = await submitText(text);
  expect(outcome.save).not.toHaveBeenCalled();
  expect(outcome.problem).toMatch(problem);
});
