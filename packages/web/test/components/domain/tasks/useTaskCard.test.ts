import { act, renderHook } from '@testing-library/react';
import { taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { PASSPORT } from '#stories/sample-data.ts';

const renderCard = () => {
  const actions = {
    update: vi.fn(() => Promise.resolve('saved' as const)),
    save: vi.fn((): Promise<'saved' | 'failed'> => Promise.resolve('failed')),
  };
  return { actions, ...renderHook(() => useTaskCard(PASSPORT, actions)) };
};

it('opens one panel at a time and closes it again', () => {
  const { actions, result } = renderCard();
  act(() => {
    result.current.switchTo('defer')();
  });
  expect(result.current.panel).toBe('defer');
  act(() => {
    result.current.switchTo('more')();
  });
  expect(result.current.panel).toBe('more');
  act(() => {
    result.current.switchTo('more')();
  });
  expect(result.current.panel).toBe('none');
  act(() => {
    result.current.switchTo('defer')();
  });
  act(() => {
    result.current.run({ kind: 'complete' });
  });
  expect(result.current.panel).toBe('none');
  expect(actions.update).toHaveBeenCalledWith(PASSPORT, { kind: 'complete' });
});

it('keeps the form open until the edit is saved', async () => {
  const { actions, result } = renderCard();
  const details = taskDetails.parse({ title: 'Renew both passports' });
  act(() => {
    result.current.switchTo('edit')();
  });
  await act(() => result.current.save(details));
  expect(result.current.panel).toBe('edit');
  actions.save.mockResolvedValue('saved');
  await act(() => result.current.save(details));
  expect(result.current.panel).toBe('none');
});
