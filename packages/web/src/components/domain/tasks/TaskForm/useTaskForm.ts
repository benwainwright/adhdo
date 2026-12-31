import type { Task, TaskDetails } from '@starter/core';
import { useDetailsForm } from '#src/hooks/useDetailsForm.ts';
import { describeProblem, parseTaskValues, toTaskValues } from './task-form-values.ts';

export interface TaskFormOptions {
  readonly start: Partial<Task>;
  readonly save: (details: TaskDetails) => Promise<unknown>;
}

export const useTaskForm = ({ start, save }: TaskFormOptions) =>
  useDetailsForm({
    start: () => toTaskValues(start),
    parse: parseTaskValues,
    explain: describeProblem,
    save,
  });
