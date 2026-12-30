import type { Clock, InboxItem, Task } from '@starter/core';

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
  dueDate: null,
  dueTime: null,
  hopedFrom: null,
  hopedUntil: null,
  estimateMinutes: 20,
  effort: 'low',
  importance: 'normal',
  status: 'available',
  deferredUntil: null,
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

export const GARDEN: Task = {
  ...PASSPORT,
  id: 'a0537163-dfaa-4153-8284-6e7f8091a2b3',
  title: 'Plan the garden',
  deferredUntil: '2027-03-01',
};
