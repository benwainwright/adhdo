import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useResponsibilityForm } from '#src/components/domain/responsibilities/ResponsibilityForm/useResponsibilityForm.ts';
import { CLEANING } from '#stories/sample-data.ts';

const renderForm = (start = {}) => {
  const save = vi.fn(() => Promise.resolve());
  return { save, ...renderHook(() => useResponsibilityForm({ start, save })) };
};

it.each([
  { values: {}, problem: /title/ },
  { values: { title: 'Mop' }, problem: /how many days/ },
  { values: { title: 'Mop', interval: '1.5' }, problem: /whole days/ },
  { values: { title: 'Mop', interval: '7', estimate: '-1' }, problem: /whole minutes/ },
])('explains what to fix in $values', async ({ values, problem }) => {
  const { save, result } = renderForm();
  act(() => {
    result.current.setValue(values);
  });
  await act(() => result.current.submit());
  expect(result.current.problem).toMatch(problem);
  expect(save).not.toHaveBeenCalled();
});

it('saves a title and a rough gap', async () => {
  const { save, result } = renderForm();
  act(() => {
    result.current.setValue({ title: 'Mop', interval: '14' });
  });
  await act(() => result.current.submit());
  expect(save).toHaveBeenCalledWith({
    title: 'Mop',
    intervalDays: 14,
    estimateMinutes: null,
    effort: 'unknown',
    lastDoneOn: null,
  });
});

it('keeps what is already known', async () => {
  const { save, result } = renderForm(CLEANING);
  await act(() => result.current.submit());
  expect(save).toHaveBeenCalledWith({
    title: 'Clean the bathroom',
    intervalDays: 7,
    estimateMinutes: 20,
    effort: 'medium',
    lastDoneOn: '2026-12-20',
  });
});
