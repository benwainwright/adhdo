import { MOST_ACTIVE_PROJECTS, type Project, type ProjectDetails } from '@starter/core';
import { useAdding } from '#src/useAdding.ts';

interface ProjectListOptions {
  readonly projects: readonly Project[];
  readonly add: (details: ProjectDetails) => Promise<'saved' | 'failed'>;
}

export function useProjectList({ projects, add }: ProjectListOptions) {
  const listWith = (...wanted: Project['status'][]) =>
    projects.filter(({ status }) => wanted.includes(status));
  const active = listWith('active');
  const groups = [
    { name: 'Active', projects: active },
    { name: 'Paused', projects: listWith('paused') },
    { name: 'Finished', projects: listWith('completed', 'archived') },
  ].filter((group) => group.projects.length > 0);
  return {
    groups,
    advice:
      active.length > MOST_ACTIVE_PROJECTS
        ? `You have ${String(active.length)} active projects. Pausing one or two can make the rest easier to move.`
        : '',
    ...useAdding(add),
  };
}
