import type { Project, ProjectDetails } from '@starter/core';
import { useDetailsForm } from '#src/hooks/useDetailsForm.ts';
import { parseProjectValues, toProjectValues } from './project-form-values.ts';

export interface ProjectFormOptions {
  readonly start: Partial<Project>;
  readonly save: (details: ProjectDetails) => Promise<unknown>;
}

export const useProjectForm = ({ start, save }: ProjectFormOptions) =>
  useDetailsForm({
    start: () => toProjectValues(start),
    parse: parseProjectValues,
    explain: () => 'Give it a title.',
    save,
  });
