import type { Project } from '@starter/core';
import { createContext, useContext } from 'react';

export const KnownProjects = createContext<readonly Project[]>([]);

export function useKnownProjects() {
  const projects = useContext(KnownProjects);
  return {
    projects,
    findProject: (wanted: string | null) => projects.find(({ id }) => id === wanted),
  };
}
