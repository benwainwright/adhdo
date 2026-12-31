import type { Project, ProjectDetails } from '@starter/core';
import type { Outcome } from '#src/data/useCommands.ts';
import { useAdding } from '#src/hooks/useAdding.ts';

interface ProjectListOptions {
  readonly projects: readonly Project[];
  readonly mostActive: number;
  readonly add: (details: ProjectDetails) => Promise<Outcome>;
}

export function useProjectList({ projects, mostActive, add }: ProjectListOptions) {
  const listWith = (...wanted: Project['status'][]) =>
    projects.filter(({ status }) => wanted.includes(status));
  const active = listWith('active');
  const groups = [
    { name: 'Active', projects: active },
    { name: 'Paused', projects: listWith('paused') },
    { name: 'Finished', projects: listWith('completed') },
    { name: 'Deleted', projects: listWith('archived') },
  ].filter((group) => group.projects.length > 0);
  return {
    groups,
    advice:
      active.length > mostActive
        ? `You have ${String(active.length)} active projects. Pausing one or two can make the rest easier to move.`
        : '',
    ...useAdding(add),
  };
}
