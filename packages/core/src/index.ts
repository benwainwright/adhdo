import { z } from 'zod';

export const greeting = z.object({ message: z.string().trim().min(1) });
export type Greeting = z.infer<typeof greeting>;

export const hasText = (value: string | undefined): value is string =>
  value !== undefined && value.length > 0;

export const REVALIDATE_CACHE_CONTROL = 'private, no-cache';

export const recordId = z.uuid();

export const settings = z.object({ heading: z.string().trim().min(1) });

export {
  account,
  accountList,
  credentials,
  registration,
  session,
  SHORTEST_PASSWORD,
  type Account,
  type Credentials,
} from './accounts.ts';

export {
  addDays,
  countDaysBetween,
  DEFAULT_TIME_ZONE,
  findInstant,
  findLocalDate,
  findLocalTime,
} from './dates.ts';

export {
  capture,
  inboxItem,
  inboxList,
  inboxOutcome,
  LONGEST_CAPTURE,
  type Capture,
  type InboxItem,
  type InboxOutcome,
} from './inbox.ts';

export {
  EFFORTS,
  hasMissedDeadline,
  IMPORTANCES,
  LONGEST_ESTIMATE,
  LONGEST_NOTES,
  LONGEST_TITLE,
  newTask,
  task,
  taskChange,
  taskDetails,
  taskList,
  TASK_STATUSES,
  type Clock,
  type NewTask,
  type Task,
  type TaskChange,
  type TaskDetails,
} from './tasks.ts';
