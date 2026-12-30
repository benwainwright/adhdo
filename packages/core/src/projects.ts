import { z } from 'zod';
import { importance, notes, title, type Task } from './tasks.ts';

export const PROJECT_STATUSES = ['active', 'paused', 'completed', 'archived'] as const;
export const MOST_ACTIVE_PROJECTS = 3;

export const projectDetails = z.object({ title, outcome: notes, importance });
export type ProjectDetails = z.infer<typeof projectDetails>;

export const newProject = projectDetails.extend({ id: z.uuid() });
export type NewProject = z.infer<typeof newProject>;

export const project = newProject.extend({
  status: z.enum(PROJECT_STATUSES),
  createdAt: z.iso.datetime(),
  movedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(),
});
export type Project = z.infer<typeof project>;

export const projectList = z.object({ projects: z.array(project) });

export const projectChange = z.object({
  kind: z.enum(['pause', 'resume', 'keep', 'complete', 'archive']),
});
export type ProjectChange = z.infer<typeof projectChange>;

export function findProjectStatus({ kind }: ProjectChange) {
  switch (kind) {
    case 'pause': {
      return 'paused';
    }
    case 'keep':
    case 'resume': {
      return 'active';
    }
    case 'complete': {
      return 'completed';
    }
    case 'archive': {
      return 'archived';
    }
  }
}

export function findSteps({ id }: Pick<Project, 'id'>, tasks: readonly Task[]) {
  return tasks.filter(({ projectId }) => projectId === id);
}

export const isMissingStep = (project: Pick<Project, 'id' | 'status'>, tasks: readonly Task[]) =>
  project.status === 'active' &&
  findSteps(project, tasks).every(({ status }) => status === 'completed' || status === 'archived');
