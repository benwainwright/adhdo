import type { Task, TaskDetails } from '@starter/core';
import { useState } from 'react';
import {
  describeProblem,
  parseTaskValues,
  toTaskValues,
  type TaskFormValues,
} from './task-form-values.ts';

export interface TaskFormOptions {
  readonly start: Partial<Task>;
  readonly save: (details: TaskDetails) => Promise<unknown>;
}

export function useTaskForm({ start, save }: TaskFormOptions) {
  const [values, setValues] = useState(() => toTaskValues(start));
  const [problem, setProblem] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const setValue = (changed: Partial<TaskFormValues>) => {
    setValues((current) => ({ ...current, ...changed }));
  };

  const submit = async () => {
    const details = parseTaskValues(values);
    if (!details) {
      setProblem(describeProblem(values));
      return;
    }
    setProblem('');
    setIsSaving(true);
    await save(details);
    setIsSaving(false);
  };

  return { values, problem, isSaving, setValue, submit };
}
