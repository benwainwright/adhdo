import type { Clock, Project, Responsibility, Task, WeeklyPlan } from '#src/index.ts';

export const TODAY = '2027-01-04';
export const CLOCK: Clock = {
  now: new Date(`${TODAY}T18:00:00.000Z`),
  timeZone: 'Europe/London',
};

const CREATED = '2027-01-04T09:00:00.000Z';

export const makeTask = (id: string, details: Partial<Task> = {}): Task => ({
  id,
  title: id,
  notes: '',
  parentId: null,
  projectId: null,
  dueDate: null,
  dueTime: null,
  hopedFrom: null,
  hopedUntil: null,
  allowedDays: [],
  estimateMinutes: null,
  effort: 'unknown',
  importance: 'normal',
  dependsOn: [],
  status: 'available',
  deferredUntil: null,
  timesDeferred: 0,
  obstacle: null,
  originalText: null,
  createdAt: CREATED,
  consideredAt: CREATED,
  finishedAt: null,
  ...details,
});

export const makePlan = (details: Partial<WeeklyPlan> = {}): WeeklyPlan => ({
  week: TODAY,
  mode: 'steady',
  objectives: [],
  reflection: '',
  checkedOn: null,
  carried: [],
  ...details,
});

export const makeProject = (id: string, details: Partial<Project> = {}): Project => ({
  id,
  title: id,
  outcome: '',
  importance: 'normal',
  status: 'active',
  createdAt: CREATED,
  movedAt: CREATED,
  finishedAt: null,
  ...details,
});

export const makeResponsibility = (
  id: string,
  details: Partial<Responsibility> = {},
): Responsibility => ({
  id,
  title: id,
  intervalDays: 7,
  estimateMinutes: null,
  effort: 'unknown',
  lastDoneOn: null,
  status: 'active',
  deferredUntil: null,
  createdAt: CREATED,
  ...details,
});
