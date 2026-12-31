import { renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useProjectList } from '#src/components/features/projects/ProjectList/useProjectList.ts';
import { SHELVES, SPANISH } from '#stories/sample-data.ts';

const USUAL = { add: () => Promise.resolve('saved' as const), mostActive: 3 };

it('groups projects and leaves out empty groups', () => {
  const done = { ...SHELVES, id: '1', status: 'completed' as const };
  const gone = { ...SHELVES, id: '2', status: 'archived' as const };
  const projects = [SHELVES, done, SPANISH, gone];
  const { result } = renderHook(() => useProjectList({ ...USUAL, projects }));
  expect(result.current.groups).toEqual([
    { name: 'Active', projects: [SHELVES] },
    { name: 'Paused', projects: [SPANISH] },
    { name: 'Finished', projects: [done] },
    { name: 'Deleted', projects: [gone] },
  ]);
  const empty = renderHook(() => useProjectList({ ...USUAL, projects: [] }));
  expect(empty.result.current.groups).toEqual([]);
});

const readAdvice = (mostActive: number) => {
  const projects = ['1', '2', '3'].map((id) => ({ ...SHELVES, id }));
  return renderHook(() => useProjectList({ ...USUAL, mostActive, projects })).result.current.advice;
};

it('suggests pausing something only past the number that feels like enough', () => {
  expect(readAdvice(3)).toBe('');
  expect(readAdvice(2)).toMatch(/^You have 3 active projects/);
});
