import { taskDetails, type Task, type TaskDetails } from '@starter/core';

export interface TaskFormValues {
  readonly title: string;
  readonly notes: string;
  readonly projectId: string;
  readonly dueDate: string;
  readonly dueTime: string;
  readonly hopedFrom: string;
  readonly hopedUntil: string;
  readonly estimate: string;
  readonly effort: string;
  readonly importance: string;
}

const toNullable = (value: string) => (value === '' ? null : value);

const toTimingValues = (task: Partial<Task>) => ({
  dueDate: task.dueDate ?? '',
  dueTime: task.dueTime ?? '',
  hopedFrom: task.hopedFrom ?? '',
  hopedUntil: task.hopedUntil ?? '',
});

export const toTaskValues = (task: Partial<Task>): TaskFormValues => ({
  ...toTimingValues(task),
  title: task.title ?? '',
  notes: task.notes ?? '',
  projectId: task.projectId ?? '',
  estimate: String(task.estimateMinutes ?? ''),
  effort: task.effort ?? 'unknown',
  importance: task.importance ?? 'normal',
});

export function parseTaskValues(values: TaskFormValues): TaskDetails | undefined {
  const { estimate, projectId, dueDate, dueTime, hopedFrom, hopedUntil, ...rest } = values;
  const details = taskDetails.safeParse({
    ...rest,
    projectId: toNullable(projectId),
    dueDate: toNullable(dueDate),
    dueTime: toNullable(dueTime),
    hopedFrom: toNullable(hopedFrom),
    hopedUntil: toNullable(hopedUntil),
    estimateMinutes: estimate === '' ? null : Number(estimate),
  });
  return details.success ? details.data : undefined;
}

export function describeProblem({
  title,
  dueDate,
  dueTime,
  hopedFrom,
  hopedUntil,
}: TaskFormValues) {
  if (title.trim() === '') {
    return 'Give it a title.';
  }
  if (dueTime !== '' && dueDate === '') {
    return 'Add the deadline’s date as well as its time.';
  }
  return hopedUntil !== '' && hopedFrom > hopedUntil
    ? 'The day you’d like to start is after the day you’d like to finish.'
    : 'Check the time it might take. It needs to be a whole number of minutes, up to a day.';
}
