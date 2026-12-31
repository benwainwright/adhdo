import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, it } from 'bun:test';
import { KnownProjects, useKnownProjects } from '#src/data/projects/known-projects.ts';
import { SHELVES, SPANISH } from '#stories/sample-data.ts';

const wrapper = ({ children }: { readonly children: ReactNode }) => (
  <KnownProjects value={[SHELVES, SPANISH]}>{children}</KnownProjects>
);

it('finds the project a task belongs to', () => {
  const { result } = renderHook(useKnownProjects, { wrapper });
  expect(result.current.findProject(SPANISH.id)).toBe(SPANISH);
  expect(result.current.findProject(null)).toBeUndefined();
});
