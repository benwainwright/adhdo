import { act, renderHook } from '@testing-library/react';
import { taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useTaskForm } from '#src/components/domain/tasks/TaskForm/useTaskForm.ts';
import { WORKING_DAYS } from '#src/lib/weekdays.ts';

const renderForm = () => {
  const save = vi.fn(() => Promise.resolve());
  return { save, ...renderHook(() => useTaskForm({ start: {}, save })) };
};

it.each([
  { values: {}, problem: /title/ },
  { values: { title: 'Read', dueTime: '09:00' }, problem: /deadline’s date/ },
  {
    values: { title: 'Read', hopedFrom: '2027-01-05', hopedUntil: '2027-01-04' },
    problem: /start is after/,
  },
  { values: { title: 'Read', estimate: '1.5' }, problem: /whole number of minutes/ },
])('explains what to fix in $values', async ({ values, problem }) => {
  const { save, result } = renderForm();
  act(() => {
    result.current.setValue(values);
  });
  await act(() => result.current.submit());
  expect(result.current.problem).toMatch(problem);
  expect(save).not.toHaveBeenCalled();
});

it('keeps the days a task is allowed on, and can go back to any day', async () => {
  const save = vi.fn(() => Promise.resolve());
  const start = { title: 'Ring the bank', allowedDays: [...WORKING_DAYS] };
  const { result } = renderHook(() => useTaskForm({ start, save }));
  expect(result.current.values.dayChoice).toBe('weekdays');
  await act(() => result.current.submit());
  expect(save).toHaveBeenLastCalledWith(taskDetails.parse(start));
  act(() => {
    result.current.setValue({ dayChoice: 'any' });
  });
  await act(() => result.current.submit());
  expect(save).toHaveBeenLastCalledWith(taskDetails.parse({ title: 'Ring the bank' }));
});

it('saves a task with nothing but a title', async () => {
  const { save, result } = renderForm();
  await act(() => result.current.submit());
  act(() => {
    result.current.setValue({ title: ' Read ' });
  });
  await act(() => result.current.submit());
  expect(save).toHaveBeenCalledWith(taskDetails.parse({ title: 'Read' }));
  expect(result.current).toMatchObject({ problem: '', isSaving: false });
});
