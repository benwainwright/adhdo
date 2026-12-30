import { projectDetails, type Project, type ProjectDetails } from '@starter/core';

export interface ProjectFormValues {
  readonly title: string;
  readonly outcome: string;
  readonly importance: string;
}

export const toProjectValues = (project: Partial<Project>): ProjectFormValues => ({
  title: project.title ?? '',
  outcome: project.outcome ?? '',
  importance: project.importance ?? 'normal',
});

export function parseProjectValues(values: ProjectFormValues): ProjectDetails | undefined {
  const details = projectDetails.safeParse(values);
  return details.success ? details.data : undefined;
}
