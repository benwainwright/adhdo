import type { ReactNode } from 'react';
import { KnownProjects } from '#src/data/projects/known-projects.ts';
import { useProjects } from '#src/data/projects/useProjects.ts';

export function ProjectsProvider({ children }: { readonly children: ReactNode }) {
  const { state } = useProjects();
  return <KnownProjects value={state.kind === 'ready' ? state.data : []}>{children}</KnownProjects>;
}
