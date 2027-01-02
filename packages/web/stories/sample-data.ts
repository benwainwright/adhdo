import type { Clock, InboxItem, Project, Responsibility, Task } from '@starter/core';

export const CLOCK: Clock = { now: new Date('2027-01-04T12:00:00Z'), timeZone: 'Europe/London' };

export const DENTIST: InboxItem = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  text: 'book dentist',
  createdAt: '2026-12-30T12:00:00.000Z',
};

export const BATHROOM: InboxItem = {
  id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  text: 'clean bathroom',
  createdAt: '2026-12-29T12:00:00.000Z',
};

export const PASSPORT: Task = {
  id: '7d204e30-ac77-4e20-9f51-3b4c5d6e7f80',
  title: 'Renew passport',
  notes: '',
  parentId: null,
  projectId: null,
  dueDate: null,
  dueTime: null,
  hopedFrom: null,
  hopedUntil: null,
  allowedDays: [],
  estimateMinutes: 20,
  effort: 'low',
  importance: 'normal',
  dependsOn: [],
  status: 'available',
  deferredUntil: null,
  timesDeferred: 0,
  obstacle: null,
  originalText: null,
  createdAt: '2026-12-30T12:00:00.000Z',
  consideredAt: '2026-12-30T12:00:00.000Z',
  finishedAt: null,
};

export const TAX: Task = {
  ...PASSPORT,
  id: '8e315f41-bd88-4f31-a062-4c5d6e7f8091',
  title: 'File tax return',
  notes: 'The reference number is in the filing cabinet.',
  dueDate: '2027-01-31',
  dueTime: '23:59',
};

export const PLUMBER: Task = {
  ...PASSPORT,
  id: '9f426052-ce99-4042-b173-5d6e7f8091a2',
  title: 'Hear back from the plumber',
  status: 'waiting',
};

export const SHELVES: Project = {
  id: 'b1648274-e0bb-4264-9395-7f8091a2b3c4',
  title: 'Build shelves',
  outcome: 'Books off the floor',
  importance: 'normal',
  status: 'active',
  createdAt: '2026-12-01T12:00:00.000Z',
  movedAt: '2026-12-30T12:00:00.000Z',
  finishedAt: null,
};

export const LOFT: Task = {
  ...PASSPORT,
  id: '27cae8da-46bb-48ca-99fb-d5e6f7081920',
  title: 'Clear the loft',
  timesDeferred: 3,
};

export const NOVEL: Project = {
  ...SHELVES,
  id: '38dbf9eb-57cc-49db-8a0c-e6f708192031',
  title: 'Write a novel',
  movedAt: '2026-11-01T12:00:00.000Z',
};

export const SPANISH: Project = {
  ...SHELVES,
  id: 'c2759385-f1cc-4375-84a6-8091a2b3c4d5',
  title: 'Learn Spanish',
  outcome: '',
  status: 'paused',
};

export const MEASURE: Task = {
  ...PASSPORT,
  id: 'd386a496-02dd-4486-95b7-91a2b3c4d5e6',
  title: 'Measure the alcove',
  projectId: SHELVES.id,
};

export const CLEANING: Responsibility = {
  id: 'e497b5a7-13ee-4597-a6c8-a2b3c4d5e6f7',
  title: 'Clean the bathroom',
  intervalDays: 7,
  estimateMinutes: 20,
  effort: 'medium',
  lastDoneOn: '2026-12-20',
  status: 'active',
  deferredUntil: null,
  createdAt: '2026-12-01T12:00:00.000Z',
};

export const PLANTS: Responsibility = {
  ...CLEANING,
  id: 'f5a8c6b8-24ff-46a8-b7d9-b3c4d5e6f708',
  title: 'Water the plants',
  lastDoneOn: '2027-01-03',
};

export const GARDEN: Task = {
  ...PASSPORT,
  id: 'a0537163-dfaa-4153-8284-6e7f8091a2b3',
  title: 'Plan the garden',
  deferredUntil: '2027-03-01',
};
