import { z } from 'zod';
import {
  findInstant,
  findLocalDate,
  localDate,
  localTime,
  WEEKDAYS,
  type Clock,
} from '#src/dates.ts';
import { obstacle } from './obstacles.ts';

export const LONGEST_TITLE = 200;
export const LONGEST_NOTES = 5000;
export const LONGEST_ESTIMATE = 1440;
export const FIRST_STEP_MINUTES = 10;

export const EFFORTS = ['unknown', 'low', 'medium', 'high'] as const;
export const IMPORTANCES = ['low', 'normal', 'high'] as const;
export const TASK_STATUSES = ['available', 'waiting', 'completed', 'archived'] as const;

export const title = z.string().trim().min(1).max(LONGEST_TITLE);
export const notes = z.string().trim().max(LONGEST_NOTES).default('');
export const effort = z.enum(EFFORTS).default('unknown');
export const importance = z.enum(IMPORTANCES).default('normal');
export const estimateMinutes = z.int().min(1).max(LONGEST_ESTIMATE).nullable().default(null);

export const MOST_DEPENDENCIES = 20;

const taskFields = z.object({
  title,
  notes,
  projectId: z.uuid().nullable().default(null),
  dueDate: localDate.nullable().default(null),
  dueTime: localTime.nullable().default(null),
  hopedFrom: localDate.nullable().default(null),
  hopedUntil: localDate.nullable().default(null),
  allowedDays: z.array(z.enum(WEEKDAYS)).max(WEEKDAYS.length).default([]),
  estimateMinutes,
  effort,
  importance,
  dependsOn: z.array(z.uuid()).max(MOST_DEPENDENCIES).default([]),
});

type Timing = Pick<z.infer<typeof taskFields>, 'dueDate' | 'dueTime' | 'hopedFrom' | 'hopedUntil'>;

const hasPossibleTiming = ({ dueDate, dueTime, hopedFrom, hopedUntil }: Timing) =>
  (dueTime === null || dueDate !== null) &&
  (hopedFrom === null || hopedUntil === null || hopedFrom <= hopedUntil);

export const taskDetails = taskFields.refine(hasPossibleTiming);
export type TaskDetails = z.infer<typeof taskDetails>;

export const newTask = taskFields.extend({ id: z.uuid() }).refine(hasPossibleTiming);
export type NewTask = z.infer<typeof newTask>;

export const MOST_STEPS = 10;

const taskStep = z.object({
  id: z.uuid(),
  title,
  estimateMinutes: estimateMinutes.optional(),
});
const steps = z.array(taskStep).min(1).max(MOST_STEPS);
export const taskSteps = z.object({ steps });
export type TaskSteps = z.infer<typeof taskSteps>;

export const task = taskFields.extend({
  id: z.uuid(),
  parentId: z.uuid().nullable(),
  status: z.enum(TASK_STATUSES),
  deferredUntil: localDate.nullable(),
  timesDeferred: z.int().min(0),
  obstacle: obstacle.nullable(),
  originalText: z.string().nullable(),
  createdAt: z.iso.datetime(),
  consideredAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(),
});
export type Task = z.infer<typeof task>;

export const isOpenTask = ({ status }: Pick<Task, 'status'>) =>
  status === 'available' || status === 'waiting';

export const taskList = z.object({ tasks: z.array(task) });

const learned = obstacle.nullable().optional();

export const taskChange = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('complete') }),
  z.object({ kind: z.literal('archive') }),
  z.object({ kind: z.literal('wait') }),
  z.object({ kind: z.literal('reopen'), obstacle: learned }),
  z.object({ kind: z.literal('keep'), obstacle: learned }),
  z.object({ kind: z.literal('defer'), until: localDate.nullable(), obstacle: learned }),
]);
export type TaskChange = z.infer<typeof taskChange>;

export function hasMissedDeadline(
  { dueDate, dueTime }: Pick<Task, 'dueDate' | 'dueTime'>,
  { now, timeZone }: Clock,
) {
  if (dueDate === null) {
    return false;
  }
  return dueTime === null
    ? dueDate < findLocalDate(now, timeZone)
    : findInstant({ date: dueDate, time: dueTime }, timeZone) < now;
}
