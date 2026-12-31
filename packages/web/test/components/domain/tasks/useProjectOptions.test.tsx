import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, it } from 'bun:test';
import { useProjectOptions } from '#src/components/domain/tasks/ProjectField/useProjectOptions.ts';
import { KnownProjects } from '#src/data/projects/known-projects.ts';
import { SHELVES, SPANISH } from '#stories/sample-data.ts';

const OLD = { ...SHELVES, id: 'old', title: 'Old project', status: 'completed' } as const;

const wrapper = ({ children }: { readonly children: ReactNode }) => (
  <KnownProjects value={[SHELVES, SPANISH, OLD]}>{children}</KnownProjects>
);

const OPEN = [
  { value: '', label: 'Not part of a project' },
  { value: SHELVES.id, label: 'Build shelves' },
  { value: SPANISH.id, label: 'Learn Spanish' },
];

it('offers open projects', () => {
  expect(renderHook(() => useProjectOptions(''), { wrapper }).result.current).toEqual(OPEN);
});

it('offers a finished project only if it is already chosen', () => {
  expect(renderHook(() => useProjectOptions('old'), { wrapper }).result.current).toEqual([
    ...OPEN,
    { value: 'old', label: 'Old project' },
  ]);
});

it('offers nothing when there are no projects', () => {
  expect(renderHook(() => useProjectOptions('')).result.current).toEqual([]);
});
