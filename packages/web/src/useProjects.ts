import { projectList } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from './client.ts';
import { toLoadable } from './toLoadable.ts';

async function loadProjects() {
  const response = await client.api.projects.$get();
  return projectList.parse(await response.json()).projects;
}

export function useProjects() {
  const projects = useQuery({ queryKey: ['projects'], queryFn: loadProjects });
  return { state: toLoadable(projects), retry: () => void projects.refetch() };
}
