import { taskDetails, type Task, type TaskDetails, type Weekday } from '@starter/core';
import { findDayChoice, listAllowedDays } from '#src/components/domain/tasks/day-choices.ts';

export interface TaskFormValues {
  readonly title: string;
  readonly notes: string;
  readonly projectId: string;
  readonly dueDate: string;
  readonly dueTime: string;
  readonly hopedFrom: string;
  readonly hopedUntil: string;
  readonly dayChoice: string;
  readonly chosenDays: readonly Weekday[];
  readonly estimate: string;
  readonly effort: string;
  readonly importance: string;
  readonly dependsOn: readonly string[];
}

const toNullable = (value: string) => (value === '' ? null : value);

const toTimingValues = ({ allowedDays = [], ...task }: Partial<Task>) => ({
  dueDate: task.dueDate ?? '',
  dueTime: task.dueTime ?? '',
  hopedFrom: task.hopedFrom ?? '',
  hopedUntil: task.hopedUntil ?? '',
  dayChoice: findDayChoice(allowedDays),
  chosenDays: allowedDays,
});

export const toTaskValues = (task: Partial<Task>): TaskFormValues => ({
  ...toTimingValues(task),
  title: task.title ?? '',
  notes: task.notes ?? '',
  projectId: task.projectId ?? '',
  estimate: String(task.estimateMinutes ?? ''),
  effort: task.effort ?? 'unknown',
  importance: task.importance ?? 'normal',
  dependsOn: task.dependsOn ?? [],
});

const parseTiming = (values: TaskFormValues) => ({
  dueDate: toNullable(values.dueDate),
  dueTime: toNullable(values.dueTime),
  hopedFrom: toNullable(values.hopedFrom),
  hopedUntil: toNullable(values.hopedUntil),
  allowedDays: listAllowedDays(values.dayChoice, values.chosenDays),
});

export function parseTaskValues(values: TaskFormValues): TaskDetails | undefined {
  const { title, notes, projectId, estimate, effort, importance, dependsOn } = values;
  const details = taskDetails.safeParse({
    ...parseTiming(values),
    title,
    notes,
    projectId: toNullable(projectId),
    estimateMinutes: estimate === '' ? null : Number(estimate),
    effort,
    importance,
    dependsOn,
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
