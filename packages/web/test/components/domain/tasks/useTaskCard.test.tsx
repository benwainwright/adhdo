import { act, renderHook } from '@testing-library/react';
import { taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { KnownProjects } from '#src/data/projects/known-projects.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { MEASURE, PASSPORT, SHELVES } from '#stories/sample-data.ts';

const renderCard = (task = PASSPORT) => {
  const actions = {
    update: vi.fn(() => Promise.resolve('saved' as const)),
    save: vi.fn((): Promise<Outcome> => Promise.resolve('failed')),
    split: vi.fn((): Promise<Outcome> => Promise.resolve('failed')),
    start: vi.fn(() => Promise.resolve('saved' as const)),
  };
  const rendered = renderHook(() => useTaskCard(task, actions), {
    wrapper: ({ children }) => <KnownProjects value={[SHELVES]}>{children}</KnownProjects>,
  });
  return { actions, ...rendered };
};

it('says which project a task belongs to', () => {
  expect(renderCard().result.current.projectText).toBe('');
  expect(renderCard(MEASURE).result.current.projectText).toBe('Part of Build shelves');
});

it('opens one panel at a time and closes it again', () => {
  const { actions, result } = renderCard();
  act(() => {
    result.current.switchTo('defer')();
  });
  expect(result.current.panel).toBe('defer');
  act(() => {
    result.current.switchTo('score')();
  });
  expect(result.current.panel).toBe('score');
  act(() => {
    result.current.switchTo('score')();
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

it('keeps the steps open until they are saved', async () => {
  const { actions, result } = renderCard();
  act(() => {
    result.current.switchTo('split')();
  });
  await act(() => result.current.split(['Find the form']));
  expect(result.current.panel).toBe('split');
  actions.split.mockResolvedValue('saved');
  await act(() => result.current.split(['Find the form']));
  expect(result.current.panel).toBe('none');
  expect(actions.split).toHaveBeenCalledWith(PASSPORT, ['Find the form']);
});

it('closes the first step once it is saved', async () => {
  const { actions, result } = renderCard();
  act(() => {
    result.current.switchTo('start')();
  });
  await act(() => result.current.start('Find a pen'));
  expect(actions.start).toHaveBeenCalledWith(PASSPORT, 'Find a pen');
  expect(result.current.panel).toBe('none');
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
