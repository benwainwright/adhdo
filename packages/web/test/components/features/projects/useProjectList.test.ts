import { act, renderHook } from '@testing-library/react';
import { projectDetails, taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useProjectCard } from '#src/components/features/projects/ProjectList/useProjectCard.ts';
import { useProjectList } from '#src/components/features/projects/ProjectList/useProjectList.ts';
import { MEASURE, PASSPORT, SHELVES, SPANISH } from '#stories/sample-data.ts';

const succeed = (): Promise<'saved' | 'failed'> => Promise.resolve('saved');

it('groups projects and leaves out empty groups', () => {
  const done = { ...SHELVES, id: '1', status: 'completed' as const };
  const gone = { ...SHELVES, id: '2', status: 'archived' as const };
  const projects = [SHELVES, done, SPANISH, gone];
  const { result } = renderHook(() => useProjectList({ projects, add: succeed }));
  expect(result.current.groups).toEqual([
    { name: 'Active', projects: [SHELVES] },
    { name: 'Paused', projects: [SPANISH] },
    { name: 'Finished', projects: [done, gone] },
  ]);
  const empty = renderHook(() => useProjectList({ projects: [], add: succeed }));
  expect(empty.result.current.groups).toEqual([]);
});

const readAdvice = (ids: readonly string[]) => {
  const projects = ids.map((id) => ({ ...SHELVES, id }));
  return renderHook(() => useProjectList({ projects, add: succeed })).result.current.advice;
};

it('suggests pausing something only past three active projects', () => {
  expect(readAdvice(['1', '2', '3'])).toBe('');
  expect(readAdvice(['1', '2', '3', '4'])).toMatch(/^You have 4 active projects/);
});

const renderCard = () => {
  const save = vi.fn(succeed);
  const actions = {
    update: vi.fn(succeed),
    save,
    steps: { add: vi.fn(succeed), update: vi.fn(succeed) },
  };
  const properties = { project: SHELVES, tasks: [PASSPORT, MEASURE], actions };
  return { actions, ...renderHook(() => useProjectCard(properties)) };
};

it('shows only the project’s own steps, and finishes one', () => {
  const { actions, result } = renderCard();
  expect(result.current).toMatchObject({ steps: [MEASURE], isMissingStep: false });
  act(() => {
    result.current.finishStep(MEASURE);
  });
  expect(actions.steps.update).toHaveBeenCalledWith(MEASURE, { kind: 'complete' });
});

it('closes its panel once a change is made', () => {
  const { actions, result } = renderCard();
  act(() => {
    result.current.switchTo('more')();
  });
  act(() => {
    result.current.run('pause')();
  });
  expect(result.current.panel).toBe('none');
  expect(actions.update).toHaveBeenCalledWith(SHELVES, { kind: 'pause' });
});

it('keeps a form open until it is saved', async () => {
  const { actions, result } = renderCard();
  const details = projectDetails.parse({ title: 'Build more shelves' });
  act(() => {
    result.current.switchTo('edit')();
  });
  actions.save.mockResolvedValueOnce('failed');
  await act(() => result.current.save(details));
  expect(result.current.panel).toBe('edit');
  await act(() => result.current.save(details));
  expect(actions.save).toHaveBeenLastCalledWith(SHELVES, details);
  expect(result.current.panel).toBe('none');

  act(() => {
    result.current.switchTo('step')();
  });
  const step = taskDetails.parse({ title: 'Buy brackets', projectId: SHELVES.id });
  await act(() => result.current.addStep(step));
  expect(actions.steps.add).toHaveBeenCalledWith(step);
  expect(result.current.panel).toBe('none');
});
