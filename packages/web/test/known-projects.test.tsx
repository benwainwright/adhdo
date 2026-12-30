import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, it } from 'bun:test';
import { useProjectOptions } from '#src/components/domain/tasks/ProjectField/useProjectOptions.ts';
import { KnownProjects, useKnownProjects } from '#src/known-projects.ts';
import { SHELVES, SPANISH } from '#stories/sample-data.ts';

const OLD = { ...SHELVES, id: 'old', title: 'Old project', status: 'completed' } as const;

const wrapper = ({ children }: { readonly children: ReactNode }) => (
  <KnownProjects value={[SHELVES, SPANISH, OLD]}>{children}</KnownProjects>
);

it('finds the project a task belongs to', () => {
  const { result } = renderHook(useKnownProjects, { wrapper });
  expect(result.current.findProject(SPANISH.id)).toBe(SPANISH);
  expect(result.current.findProject(null)).toBeUndefined();
});

it('offers open projects, and a finished one only if it is already chosen', () => {
  const open = [
    { value: '', label: 'Not part of a project' },
    { value: SHELVES.id, label: 'Build shelves' },
    { value: SPANISH.id, label: 'Learn Spanish' },
  ];
  expect(renderHook(() => useProjectOptions(''), { wrapper }).result.current).toEqual(open);
  expect(renderHook(() => useProjectOptions('old'), { wrapper }).result.current).toEqual([
    ...open,
    { value: 'old', label: 'Old project' },
  ]);
  expect(renderHook(() => useProjectOptions('')).result.current).toEqual([]);
});
