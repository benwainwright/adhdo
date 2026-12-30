import type { ReactNode } from 'react';
import { KnownProjects } from './known-projects.ts';
import { useProjects } from './useProjects.ts';

export function ProjectsProvider({ children }: { readonly children: ReactNode }) {
  const { state } = useProjects();
  return <KnownProjects value={state.kind === 'ready' ? state.data : []}>{children}</KnownProjects>;
}
