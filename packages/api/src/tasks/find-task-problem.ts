import type { NewTask } from '@starter/core';
import type { ProjectsRepository } from '#src/data/projects-repository.ts';
import type { TasksRepository } from '#src/data/tasks-repository.ts';

interface Sources {
  readonly owner: string;
  readonly tasks: Pick<TasksRepository, 'findDependencyProblem'>;
  readonly projects: Pick<ProjectsRepository, 'isAllowed'>;
}

export async function findTaskProblem(
  { owner, tasks, projects }: Sources,
  { id, projectId, dependsOn }: Pick<NewTask, 'id' | 'projectId' | 'dependsOn'>,
) {
  return (await projects.isAllowed(owner, projectId))
    ? tasks.findDependencyProblem(owner, { id, dependsOn })
    : 'No such project';
}
