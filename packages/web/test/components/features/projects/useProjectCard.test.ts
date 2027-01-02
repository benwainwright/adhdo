import { act, renderHook } from '@testing-library/react';
import { projectDetails, taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useProjectCard } from '#src/components/features/projects/ProjectList/useProjectCard.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { MEASURE, PASSPORT, SHELVES } from '#stories/sample-data.ts';

const succeed = (): Promise<Outcome> => Promise.resolve('saved');

const renderCard = (tasks = [PASSPORT, MEASURE]) => {
  const save = vi.fn(succeed);
  const actions = {
    update: vi.fn(succeed),
    save,
    steps: { add: vi.fn(succeed), update: succeed, save: succeed, split: succeed, start: succeed },
  };
  const properties = { project: SHELVES, tasks, actions };
  return { actions, ...renderHook(() => useProjectCard(properties)) };
};

it('shows only the project’s own steps', () => {
  const { result } = renderCard();
  expect(result.current).toMatchObject({ steps: [MEASURE], isMissingStep: false });
});

it('keeps steps that come after something else out of the way', () => {
  const drill = { ...MEASURE, id: '1', title: 'Drill', dependsOn: [MEASURE.id] };
  const { result } = renderCard([drill, MEASURE]);
  expect(result.current).toMatchObject({ steps: [MEASURE, drill], limit: 1 });
  expect(result.current.describeStep(drill)).toBe('After “Measure the alcove”');
});

it('shows a few steps at first', () => {
  const steps = ['1', '2', '3', '4'].map((id) => ({ ...MEASURE, id }));
  expect(renderCard(steps).result.current.limit).toBe(3);
});

it('closes its panel once a change is made', () => {
  const { actions, result } = renderCard();
  act(() => {
    result.current.switchTo('step')();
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
